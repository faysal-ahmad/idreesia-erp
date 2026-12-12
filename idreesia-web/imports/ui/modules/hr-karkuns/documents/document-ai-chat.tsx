import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircleOutlined,
  EditOutlined,
  LoadingOutlined,
  SendOutlined,
  StopOutlined,
} from '@ant-design/icons';
import { Alert, Button, Input, Tag, Tooltip } from 'antd';

import {
  HR_KARKUN_AI_DOCUMENT_CHAT_HISTORY,
  HR_KARKUN_AI_MAX_MESSAGE_LENGTH,
  HrKarkunAiDocumentChatEvent,
} from 'meteor/idreesia-common/constants/hr/karkun-ai';
import {
  KarkunDocumentLanguageNames,
  type KarkunDocumentLanguageValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';

import { postEventStream } from '../common/ai/post-event-stream';
import MarkdownText from '../common/markdown/markdown-text';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  /** The reply changed the document's text. */
  changed?: boolean;
}

interface DoneEvent {
  reply: string;
  content: string | null;
  changeSummary: string | null;
  warning: string | null;
}

interface Props {
  documentId: string;
  /** The language of the text this chat drafts. */
  language: KarkunDocumentLanguageValue;
  /** The text in the editor now: sent with each message. */
  content: string;
  /** Puts the AI's new text in the editor. */
  onApply: (content: string, changeSummary: string | null) => void;
  /** While the AI is replying, the editor is read-only so no edits are lost. */
  onBusyChange: (busy: boolean) => void;
}

const NEW_DOCUMENT_EXAMPLES = [
  'Write a first draft from the title and description.',
  'Ask me what you need to know, then write a first draft.',
];

const EXISTING_DOCUMENT_EXAMPLES = [
  'Make the wording shorter and plainer.',
  'What is missing or unclear in this document?',
  'Add a section on records to keep.',
];

/**
 * Draft with AI: a conversation beside the editor. Each message goes to the AI
 * with the editor's current text; when the reply changes the text, the new
 * text goes into the editor (the page offers Undo, and nothing is saved until
 * the user clicks Save). There is one conversation per language, and it is
 * not stored: it is gone when the user leaves the page.
 */
const KarkunDocumentAiChat = ({ documentId, language, content, onApply, onBusyChange }: Props) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [pending, setPending] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [documentCharacters, setDocumentCharacters] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const aborter = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const streaming = pending !== null;

  useEffect(() => {
    const element = scrollRef.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [messages.length, replyText, documentCharacters, pending]);

  useEffect(() => {
    onBusyChange(streaming);
  }, [streaming, onBusyChange]);

  // Leaving the page stops a reply that is still being written.
  useEffect(() => () => aborter.current?.abort(), []);

  const finish = () => {
    aborter.current = null;
    setPending(null);
    setReplyText('');
    setDocumentCharacters(0);
  };

  const send = async (text: string) => {
    const message = text.trim();
    if (!message || streaming) return;
    const controller = new AbortController();
    aborter.current = controller;
    setInput('');
    setError(null);
    setPending(message);
    setReplyText('');
    setDocumentCharacters(0);

    // The AI only needs to know that earlier replies changed the text: it gets the text as it is now.
    const history = messages.slice(-HR_KARKUN_AI_DOCUMENT_CHAT_HISTORY).map(item => ({
      role: item.role,
      content: item.changed ? `${item.content}\n\n[I updated the document.]` : item.content,
    }));
    let done: DoneEvent | null = null;
    let failed: string | null = null;

    await postEventStream(
      '/api/hr-karkun-ai/document-chat',
      { documentId, language, content, history, message },
      {
        signal: controller.signal,
        failure: 'The AI could not reply',
        onError: reason => {
          failed = reason;
        },
        onEvent: event => {
          switch (event.type) {
            case HrKarkunAiDocumentChatEvent.TEXT:
              setReplyText(previous => previous + event.delta);
              break;
            case HrKarkunAiDocumentChatEvent.DOCUMENT:
              setDocumentCharacters(event.characters ?? 0);
              break;
            case HrKarkunAiDocumentChatEvent.DONE:
              done = event as DoneEvent;
              break;
            case HrKarkunAiDocumentChatEvent.ERROR:
              failed = event.error;
              break;
            default:
              break;
          }
        },
      }
    );

    if (aborter.current !== controller) return; // Stopped.
    finish();
    const reply = done as DoneEvent | null;
    if (reply) {
      setMessages(previous => [
        ...previous,
        { role: 'user', content: message },
        { role: 'assistant', content: reply.reply, changed: reply.content !== null },
      ]);
      if (reply.content !== null) onApply(reply.content, reply.changeSummary);
      setWarning(reply.warning);
    } else {
      setError(failed ?? 'The AI could not reply. Please try again.');
      setInput(message);
    }
  };

  const stop = () => {
    const message = pending;
    aborter.current?.abort();
    finish();
    if (message) setInput(message);
  };

  const examples = content.trim() ? EXISTING_DOCUMENT_EXAMPLES : NEW_DOCUMENT_EXAMPLES;

  return (
    <div className="karkun-document-ai-chat">
      <div className="karkun-document-ai-chat-messages" ref={scrollRef}>
        {!messages.length && !pending ? (
          <div className="karkun-document-ai-chat-welcome">
            <p>
              Tell the AI what to write or change in the {KarkunDocumentLanguageNames[language]} text, and keep
              going until it is right. Its changes go into the editor; nothing is saved until you click Save.
              You can write to it in English or Urdu.
            </p>
            <div className="karkun-document-ai-chat-examples">
              {examples.map(example => (
                <Button key={example} size="small" onClick={() => send(example)}>
                  {example}
                </Button>
              ))}
            </div>
          </div>
        ) : null}

        {messages.map((message, index) =>
          message.role === 'user' ? (
            <div key={index} className="karkun-document-ai-chat-message karkun-document-ai-chat-message-user">
              <div className="karkun-document-ai-chat-bubble">{message.content}</div>
            </div>
          ) : (
            <div key={index} className="karkun-document-ai-chat-message karkun-document-ai-chat-message-assistant">
              <div className="karkun-document-ai-chat-bubble">
                <MarkdownText text={message.content} />
                {message.changed ? (
                  <Tag icon={<CheckCircleOutlined />} color="green">
                    Updated the text
                  </Tag>
                ) : null}
              </div>
            </div>
          )
        )}

        {pending ? (
          <>
            <div className="karkun-document-ai-chat-message karkun-document-ai-chat-message-user">
              <div className="karkun-document-ai-chat-bubble">{pending}</div>
            </div>
            <div className="karkun-document-ai-chat-message karkun-document-ai-chat-message-assistant">
              <div className="karkun-document-ai-chat-bubble">
                {replyText ? <MarkdownText text={replyText} /> : null}
                {documentCharacters ? (
                  <Tag icon={<EditOutlined />} color="blue">
                    Writing the text… {documentCharacters.toLocaleString('en')} characters
                  </Tag>
                ) : null}
                {!replyText && !documentCharacters ? (
                  <span className="karkun-document-ai-chat-muted">
                    <LoadingOutlined /> Thinking…
                  </span>
                ) : null}
              </div>
            </div>
          </>
        ) : null}
      </div>

      {error ? (
        <Alert
          type="error"
          showIcon
          closable
          message={error}
          onClose={() => setError(null)}
          className="karkun-document-ai-chat-alert"
        />
      ) : null}
      {warning ? (
        <Alert
          type="warning"
          showIcon
          closable
          message={warning}
          onClose={() => setWarning(null)}
          className="karkun-document-ai-chat-alert"
        />
      ) : null}

      <div className="karkun-document-ai-chat-input">
        <Input.TextArea
          value={input}
          onChange={event => setInput(event.target.value)}
          onPressEnter={event => {
            if (!event.shiftKey) {
              event.preventDefault();
              send(input);
            }
          }}
          placeholder="Ask for a draft or a change… (Shift+Enter for a new line)"
          autoSize={{ minRows: 2, maxRows: 8 }}
          maxLength={HR_KARKUN_AI_MAX_MESSAGE_LENGTH}
          disabled={streaming}
        />
        {streaming ? (
          <Tooltip title="Stop">
            <Button icon={<StopOutlined />} onClick={stop} />
          </Tooltip>
        ) : (
          <Tooltip title="Send">
            <Button type="primary" icon={<SendOutlined />} onClick={() => send(input)} disabled={!input.trim()} />
          </Tooltip>
        )}
      </div>
    </div>
  );
};

export default KarkunDocumentAiChat;
