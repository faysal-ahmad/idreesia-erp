import { useCallback, useRef, useState } from 'react';

import { HrAiChatEvent } from 'meteor/idreesia-common/constants/hr/ai';

import { postEventStream } from '../common/ai/post-event-stream';

export interface ToolActivity {
  collection: string;
  status: 'running' | 'done' | 'error';
  rowCount?: number;
  error?: string;
}

export interface ViewField {
  field: string;
  label: string;
}

/** Shown below the answer: a query result (show_table / show_stats) or employee cards (show_employee). */
export interface ChatView {
  type: string;
  resultId?: string | null;
  personIds?: Array<string | null> | null;
  title?: string | null;
  columns?: ViewField[] | null;
  stats?: ViewField[] | null;
}

export interface ChatStreamState {
  streaming: boolean;
  /** The answer so far. */
  text: string;
  tools: ToolActivity[];
  views: ChatView[];
}

interface DoneEvent {
  conversationId: string;
  text: string;
  costUsd: number;
  warning: string | null;
}

interface SendOptions {
  conversationId: string | null;
  message: string;
  onConversation?: (conversationId: string) => void;
  onDone?: (event: DoneEvent) => void;
  onError?: (error: string) => void;
}

const IDLE: ChatStreamState = { streaming: false, text: '', tools: [], views: [] };

/**
 * Sends one question to POST /api/hr-ai/chat and follows the Server-Sent
 * Events it streams back (the answer text as it is written, and each query the
 * assistant runs).
 */
const useChatStream = () => {
  const [state, setState] = useState<ChatStreamState>(IDLE);
  const aborter = useRef<AbortController | null>(null);

  const send = useCallback(async (options: SendOptions) => {
    aborter.current?.abort();
    const controller = new AbortController();
    aborter.current = controller;
    setState({ streaming: true, text: '', tools: [], views: [] });

    const handle = (event: Record<string, any>) => {
      switch (event.type) {
        case HrAiChatEvent.CONVERSATION:
          options.onConversation?.(event.conversationId);
          break;
        case HrAiChatEvent.TEXT:
          setState(prev => ({ ...prev, text: prev.text + event.delta }));
          break;
        case HrAiChatEvent.TOOL:
          setState(prev => {
            const tools = [...prev.tools];
            const last = tools[tools.length - 1];
            if (event.status !== 'running' && last?.status === 'running' && last.collection === event.collection) {
              tools[tools.length - 1] = event as ToolActivity;
            } else {
              tools.push(event as ToolActivity);
            }
            return { ...prev, tools };
          });
          break;
        case HrAiChatEvent.VIEW:
          setState(prev => ({ ...prev, views: [...prev.views, event.view as ChatView] }));
          break;
        case HrAiChatEvent.DONE:
          options.onDone?.(event as DoneEvent);
          break;
        case HrAiChatEvent.ERROR:
          options.onError?.(event.error);
          break;
        default:
          break;
      }
    };

    try {
      await postEventStream(
        '/api/hr-ai/chat',
        { conversationId: options.conversationId, message: options.message },
        {
          signal: controller.signal,
          onEvent: handle,
          onError: options.onError,
          failure: 'The assistant could not answer',
        }
      );
    } finally {
      if (aborter.current === controller) {
        aborter.current = null;
        setState(IDLE);
      }
    }
  }, []);

  const stop = useCallback(() => {
    aborter.current?.abort();
    aborter.current = null;
    setState(IDLE);
  }, []);

  return { ...state, send, stop };
};

export default useChatStream;
