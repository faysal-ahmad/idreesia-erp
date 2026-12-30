import bodyParser from 'body-parser';
import express from 'express';
import type { Request, Response } from 'express';

import { Permissions } from 'meteor/idreesia-common/constants';
import { CorrespondenceAiChatEvent } from 'meteor/idreesia-common/constants/correspondence/ai';
import {
  aiErrorCode,
  runCorrespondenceAssistantTurn,
} from 'meteor/idreesia-common/server/business-logic/correspondence-ai';

import { sendError } from './rest-errors';
import { requirePermission, type RequestWithUser } from './rest-guards';

/**
 * The Correspondence AI assistant, copied from the HR - Karkuns one
 * (setup-hr-karkun-ai-endpoints.ts): POST /api/correspondence-ai/chat with
 * { chatId?, message } streams the answer back as Server-Sent Events, each `data:` line
 * one JSON object with a `type` (CorrespondenceAiChatEvent: chat, text, tool, view, done
 * or error).
 *
 * GraphQL serves everything else about the assistant. Errors found before the stream
 * starts (not configured, over budget, a bad id) are a normal JSON error response.
 */

const CHAT_BODY_LIMIT = '32kb';

const chat = async (req: Request, res: Response) => {
  const { user } = req as RequestWithUser;
  const { chatId, message } = (req.body ?? {}) as { chatId?: unknown; message?: unknown };
  if (typeof message !== 'string') {
    res.status(400).json({ error: 'message is required.' });
    return;
  }
  if (chatId != null && typeof chatId !== 'string') {
    res.status(400).json({ error: 'chatId must be a string.' });
    return;
  }

  // Stops the work if the caller goes away.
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

  try {
    const result = await runCorrespondenceAssistantTurn(
      user,
      { chatId: chatId ?? null, message },
      {
        onChat: id => send({ type: CorrespondenceAiChatEvent.CHAT, chatId: id }),
        onText: delta => send({ type: CorrespondenceAiChatEvent.TEXT, delta }),
        onTool: event => send({ type: CorrespondenceAiChatEvent.TOOL, ...event }),
        onView: view => send({ type: CorrespondenceAiChatEvent.VIEW, view }),
      },
      aborter.signal
    );
    send({ type: CorrespondenceAiChatEvent.DONE, ...result });
    res.end();
  } catch (error) {
    if (!streaming) {
      sendError(req, res, error, 'correspondence-ai-chat');
      return;
    }
    if (!aborter.signal.aborted) {
      // A GraphQLError's message is meant for the user; anything else isn't.
      const known = aiErrorCode(error) !== undefined;
      if (!known) {
        // eslint-disable-next-line no-console
        console.error('correspondence-ai-chat failed', error);
      }
      send({
        type: CorrespondenceAiChatEvent.ERROR,
        error: known
          ? (error as Error).message
          : 'The assistant could not answer. Please try again.',
      });
    }
    res.end();
  }
};

export const createCorrespondenceAiRouter = () => {
  const router = express.Router();
  router.post(
    '/chat',
    requirePermission(Permissions.CORRESPONDENCE_USE_AI_ASSISTANT),
    bodyParser.json({ limit: CHAT_BODY_LIMIT }),
    chat
  );
  return router;
};
