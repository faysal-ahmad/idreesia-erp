import bodyParser from 'body-parser';
import express from 'express';
import type { Request, Response } from 'express';

import { Permissions } from 'meteor/idreesia-common/constants';
import { HrAiChatEvent } from 'meteor/idreesia-common/constants/hr/ai';
import {
  aiErrorCode,
  runAssistantTurn,
} from 'meteor/idreesia-common/server/business-logic/hr-employees-ai';

import { sendError } from './rest-errors';
import { requirePermission, type RequestWithUser } from './rest-guards';

/**
 * The HR - Employees AI assistant chat, POST /api/hr-ai/chat with
 * { conversationId?, message }. The answer is streamed back as Server-Sent
 * Events, each `data:` line one JSON object with a `type`
 * (HrAiChatEvent): conversation, text, tool, view, done or error. GraphQL serves
 * everything else about the assistant (settings, usage, conversations).
 *
 * Errors found before the stream starts (turned off, over budget, a bad
 * conversation id) are a normal JSON error response.
 */

const BODY_SIZE_LIMIT = '32kb';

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
    const result = await runAssistantTurn(
      user,
      { conversationId: conversationId ?? null, message },
      {
        onConversation: id => send({ type: HrAiChatEvent.CONVERSATION, conversationId: id }),
        onText: delta => send({ type: HrAiChatEvent.TEXT, delta }),
        onTool: event => send({ type: HrAiChatEvent.TOOL, ...event }),
        onView: view => send({ type: HrAiChatEvent.VIEW, view }),
      },
      aborter.signal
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
    if (!streaming) {
      sendError(req, res, error, 'hr-ai-chat');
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
      console.error('hr-ai-chat failed', error);
    }
    send({
      type: HrAiChatEvent.ERROR,
      error: known ? (error as Error).message : 'The assistant could not answer. Please try again.',
    });
    res.end();
  }
};

export const createHrAiRouter = () => {
  const router = express.Router();
  router.use(requirePermission(Permissions.HR_USE_AI_ASSISTANT));
  router.use(bodyParser.json({ limit: BODY_SIZE_LIMIT }));
  router.post('/chat', chat);
  return router;
};
