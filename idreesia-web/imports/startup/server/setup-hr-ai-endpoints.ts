import bodyParser from 'body-parser';
import express from 'express';
import type { Request, Response } from 'express';

import { Permissions } from 'meteor/idreesia-common/constants';
import { HrAiChatEvent, HrAiDocumentChatEvent } from 'meteor/idreesia-common/constants/hr/ai';
import {
  aiErrorCode,
  documentLanguage,
  runAssistantTurn,
  runDocumentChatTurn,
  runDocumentTranslation,
  type DocumentChatMessage,
} from 'meteor/idreesia-common/server/business-logic/hr-employees-ai';

import { sendError } from './rest-errors';
import { requirePermission, type RequestWithUser } from './rest-guards';

/**
 * The HR - Employees AI chats. Each streams its answer back as Server-Sent
 * Events, each `data:` line one JSON object with a `type`:
 *
 * - POST /api/hr-ai/chat with { conversationId?, message }: the AI assistant
 *   (HrAiChatEvent: conversation, text, tool, view, done or error).
 * - POST /api/hr-ai/document-chat with { documentId, language, content, history, message }:
 *   drafting a document's text, in English or Urdu, in a conversation
 *   (HrAiDocumentChatEvent: text, document, done or error).
 * - POST /api/hr-ai/document-translate with { documentId, from, source, target }:
 *   brings the document's other language in line with the finished one
 *   (HrAiDocumentChatEvent: document, done or error).
 *
 * GraphQL serves everything else about the assistant (settings, usage,
 * conversations). Errors found before the stream starts (turned off, over
 * budget, a bad id) are a normal JSON error response.
 */

const CHAT_BODY_LIMIT = '32kb';
// A whole document (up to 200,000 characters) and the conversation so far.
const DOCUMENT_CHAT_BODY_LIMIT = '1mb';
// Both languages of a document, each up to 200,000 characters (Urdu is 2 bytes a character).
const DOCUMENT_TRANSLATE_BODY_LIMIT = '2mb';

/** A language sent by the page, or a 400 answer. */
const readLanguage = (res: Response, value: unknown, name: string) => {
  try {
    return documentLanguage(value);
  } catch {
    res.status(400).json({ error: `${name} must be "en" or "ur".` });
    return null;
  }
};

/** Opens the event stream on the first event, and stops the work if the caller goes away. */
const eventStream = (res: Response) => {
  const aborter = new AbortController();
  res.on('close', () => {
    if (!res.writableEnded) aborter.abort();
  });
  let streaming = false;
  const send = (event: Record<string, unknown>) => {
    if (!streaming) {
      streaming = true;
      res.status(200);
      res.set({
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-store',
        Connection: 'keep-alive',
        // Stops proxies (and App Platform's edge) from buffering the stream.
        'X-Accel-Buffering': 'no',
      });
      res.flushHeaders();
    }
    if (!res.writableEnded) res.write(`data: ${JSON.stringify(event)}\n\n`);
  };

  /** Ends the stream with an error, or answers with a JSON error if nothing was streamed yet. */
  const fail = (req: Request, error: unknown, label: string, fallback: string) => {
    if (!streaming) {
      sendError(req, res, error, label);
      return;
    }
    if (aborter.signal.aborted) {
      res.end();
      return;
    }
    // A GraphQLError's message is meant for the user; anything else isn't.
    const known = aiErrorCode(error) !== undefined;
    if (!known) {
      // eslint-disable-next-line no-console
      console.error(`${label} failed`, error);
    }
    send({ type: HrAiChatEvent.ERROR, error: known ? (error as Error).message : fallback });
    res.end();
  };

  return { send, fail, signal: aborter.signal };
};

const chat = async (req: Request, res: Response) => {
  const { user } = req as RequestWithUser;
  const { conversationId, message } = (req.body ?? {}) as {
    conversationId?: unknown;
    message?: unknown;
  };
  if (typeof message !== 'string') {
    res.status(400).json({ error: 'message is required.' });
    return;
  }
  if (conversationId != null && typeof conversationId !== 'string') {
    res.status(400).json({ error: 'conversationId must be a string.' });
    return;
  }

  const { send, fail, signal } = eventStream(res);
  try {
    const result = await runAssistantTurn(
      user,
      { conversationId: conversationId ?? null, message },
      {
        onConversation: id => send({ type: HrAiChatEvent.CONVERSATION, conversationId: id }),
        onText: delta => send({ type: HrAiChatEvent.TEXT, delta }),
        onTool: event => send({ type: HrAiChatEvent.TOOL, ...event }),
        onView: view => send({ type: HrAiChatEvent.VIEW, view }),
      },
      signal
    );
    send({
      type: HrAiChatEvent.DONE,
      conversationId: result.conversationId,
      text: result.text,
      costUsd: result.costUsd,
      warning: result.warning,
    });
    res.end();
  } catch (error) {
    fail(req, error, 'hr-ai-chat', 'The assistant could not answer. Please try again.');
  }
};

const documentChat = async (req: Request, res: Response) => {
  const { user } = req as RequestWithUser;
  const { documentId, language, content, history, message } = (req.body ?? {}) as {
    documentId?: unknown;
    language?: unknown;
    content?: unknown;
    history?: unknown;
    message?: unknown;
  };
  if (typeof documentId !== 'string' || typeof message !== 'string') {
    res.status(400).json({ error: 'documentId and message are required.' });
    return;
  }
  if (content != null && typeof content !== 'string') {
    res.status(400).json({ error: 'content must be a string.' });
    return;
  }
  if (history != null && !Array.isArray(history)) {
    res.status(400).json({ error: 'history must be a list.' });
    return;
  }
  const chatLanguage = readLanguage(res, language, 'language');
  if (!chatLanguage) return;

  const { send, fail, signal } = eventStream(res);
  try {
    const result = await runDocumentChatTurn(
      user,
      {
        documentId,
        language: chatLanguage,
        content: content ?? null,
        history: (history ?? null) as DocumentChatMessage[] | null,
        message,
      },
      {
        onText: delta => send({ type: HrAiDocumentChatEvent.TEXT, delta }),
        onDocument: characters => send({ type: HrAiDocumentChatEvent.DOCUMENT, characters }),
      },
      signal
    );
    send({ type: HrAiDocumentChatEvent.DONE, ...result });
    res.end();
  } catch (error) {
    fail(req, error, 'hr-ai-document-chat', 'The AI could not reply. Please try again.');
  }
};

const documentTranslate = async (req: Request, res: Response) => {
  const { user } = req as RequestWithUser;
  const { documentId, from, source, target } = (req.body ?? {}) as {
    documentId?: unknown;
    from?: unknown;
    source?: unknown;
    target?: unknown;
  };
  if (typeof documentId !== 'string' || typeof source !== 'string') {
    res.status(400).json({ error: 'documentId and source are required.' });
    return;
  }
  if (target != null && typeof target !== 'string') {
    res.status(400).json({ error: 'target must be a string.' });
    return;
  }
  const fromLanguage = readLanguage(res, from, 'from');
  if (!fromLanguage) return;

  const { send, fail, signal } = eventStream(res);
  try {
    const result = await runDocumentTranslation(
      user,
      { documentId, from: fromLanguage, source, target: target ?? null },
      { onDocument: characters => send({ type: HrAiDocumentChatEvent.DOCUMENT, characters }) },
      signal
    );
    send({ type: HrAiDocumentChatEvent.DONE, ...result });
    res.end();
  } catch (error) {
    fail(req, error, 'hr-ai-document-translate', 'The AI could not update the text. Please try again.');
  }
};

export const createHrAiRouter = () => {
  const router = express.Router();
  router.post(
    '/chat',
    requirePermission(Permissions.HR_USE_AI_ASSISTANT),
    bodyParser.json({ limit: CHAT_BODY_LIMIT }),
    chat
  );
  router.post(
    '/document-chat',
    requirePermission(Permissions.HR_MANAGE_QMS),
    bodyParser.json({ limit: DOCUMENT_CHAT_BODY_LIMIT }),
    documentChat
  );
  router.post(
    '/document-translate',
    requirePermission(Permissions.HR_MANAGE_QMS),
    bodyParser.json({ limit: DOCUMENT_TRANSLATE_BODY_LIMIT }),
    documentTranslate
  );
  return router;
};
