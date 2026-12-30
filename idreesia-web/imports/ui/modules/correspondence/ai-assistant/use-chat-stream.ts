import { useCallback, useRef, useState } from 'react';

import { CorrespondenceAiChatEvent } from 'meteor/idreesia-common/constants/correspondence/ai';

import { postEventStream } from './post-event-stream';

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

/** Shown below the answer: a query result (show_table / show_stats) or conversation cards (show_conversations). */
export interface ChatView {
  type: string;
  resultId?: string | null;
  conversationIds?: string[] | null;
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
  chatId: string;
  text: string;
  costUsd: number;
  warning: string | null;
}

interface SendOptions {
  chatId: string | null;
  message: string;
  onChat?: (chatId: string) => void;
  onDone?: (event: DoneEvent) => void;
  onError?: (error: string) => void;
}

const IDLE: ChatStreamState = { streaming: false, text: '', tools: [], views: [] };

/**
 * Sends one question to POST /api/correspondence-ai/chat and follows the Server-Sent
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
        case CorrespondenceAiChatEvent.CHAT:
          options.onChat?.(event.chatId);
          break;
        case CorrespondenceAiChatEvent.TEXT:
          setState(prev => ({ ...prev, text: prev.text + event.delta }));
          break;
        case CorrespondenceAiChatEvent.TOOL:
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
        case CorrespondenceAiChatEvent.VIEW:
          setState(prev => ({ ...prev, views: [...prev.views, event.view as ChatView] }));
          break;
        case CorrespondenceAiChatEvent.DONE:
          options.onDone?.(event as DoneEvent);
          break;
        case CorrespondenceAiChatEvent.ERROR:
          options.onError?.(event.error);
          break;
        default:
          break;
      }
    };

    try {
      await postEventStream(
        '/api/correspondence-ai/chat',
        { chatId: options.chatId, message: options.message },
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
