import React, { useEffect, useRef, useState } from 'react';
import { type RouteComponentProps } from 'react-router';
import dayjs from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import {
  DatabaseOutlined,
  DeleteOutlined,
  HistoryOutlined,
  LoadingOutlined,
  PlusOutlined,
  RobotOutlined,
  SendOutlined,
  StopOutlined,
} from '@ant-design/icons';
import { Alert, Button, Empty, Input, Popconfirm, Popover, Space, Spin, Tag } from 'antd';
import { message as toast } from '/imports/ui/antd-feedback';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { CORRESPONDENCE_AI_MAX_MESSAGE_LENGTH } from 'meteor/idreesia-common/constants/correspondence/ai';
import { useBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import type { CorrespondenceAiChatByIdQuery } from 'meteor/idreesia-common/types/client-operations';

import {
  CORRESPONDENCE_AI_CHAT_BY_ID,
  CORRESPONDENCE_AI_CHATS,
  CORRESPONDENCE_AI_STATUS,
  DELETE_CORRESPONDENCE_AI_CHAT,
} from './gql';
import MarkdownText from '../common/markdown-text';
import { PlainText } from '../conversations/display';
import SubModuleNames from '../submodule-names';
import ConversationCards from './conversation-cards';
import QueryResultView from './query-result-view';
import useChatStream, { type ChatView, type ToolActivity } from './use-chat-stream';

type Chat = NonNullable<CorrespondenceAiChatByIdQuery['correspondenceAiChatById']>;
type Message = NonNullable<NonNullable<Chat['messages']>[number]>;
type MessageView = NonNullable<NonNullable<Message['views']>[number]>;

const EXAMPLES = [
  'Which conversations have waited longest for a response?',
  'How many conversations were started in each issue category this month?',
  'Which followups are overdue?',
  'Which callers followed up while still waiting for a response?',
];

const toolLabel = (tool: ToolActivity) => {
  if (tool.status === 'running') return `Querying ${tool.collection}…`;
  if (tool.status === 'error') return `${tool.collection}: query failed, retrying`;
  return `${tool.collection}: ${tool.rowCount ?? 0} row${tool.rowCount === 1 ? '' : 's'}`;
};

/** What the assistant chose to show below its answer: query results and conversation cards. */
const Views = ({ views }: { views: Array<ChatView | MessageView> }) => (
  <>
    {views.map((view, index) =>
      view.type === 'conversations' ? (
        <ConversationCards
          key={`conversations-${index}`}
          conversationIds={view.conversationIds ?? []}
          title={view.title}
        />
      ) : (
      <QueryResultView
        key={`${view.resultId}-${index}`}
        resultId={view.resultId as string}
        type={view.type ?? 'table'}
        title={view.title}
        columns={(view.columns ?? []).filter(Boolean).map(column => ({
          field: column!.field ?? '',
          label: column!.label ?? '',
        }))}
        stats={(view.stats ?? []).filter(Boolean).map(stat => ({ field: stat!.field ?? '', label: stat!.label ?? '' }))}
      />
      )
    )}
  </>
);

const MessageBubble = ({ message }: { message: Message }) =>
  message.role === 'user' ? (
    <div className="correspondence-ai-chat-message correspondence-ai-chat-message-user">
      <div className="correspondence-ai-chat-bubble">
        <PlainText text={message.content ?? ''} />
      </div>
    </div>
  ) : (
    <div className="correspondence-ai-chat-message correspondence-ai-chat-message-assistant">
      <RobotOutlined className="correspondence-ai-chat-avatar" />
      <div className="correspondence-ai-chat-bubble">
        <MarkdownText text={message.content ?? ''} showImages={false} />
        {message.views?.length ? <Views views={message.views.filter(view => view.resultId || view.conversationIds?.length) as MessageView[]} /> : null}
      </div>
    </div>
  );

/**
 * AI Assistant: ask questions about the correspondence in plain language. The
 * assistant answers from queries it runs itself, limited to what the user's own
 * Correspondence permissions allow (enforced on the server). Its threads are called
 * chats here, as conversations are those with people. They are private to their owner
 * and kept for 90 days after the last message.
 */
const AiAssistantPage = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs([ModuleNames.correspondence, SubModuleNames.aiAssistant]);
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: ['chatId'],
  });
  const chatId = (queryParams.chatId as string) || null;

  const { data: statusData, loading: statusLoading } = useQuery(CORRESPONDENCE_AI_STATUS);
  const { data: listData, refetch: refetchList } = useQuery(CORRESPONDENCE_AI_CHATS);
  const { data: chatData, loading: chatLoading, refetch: refetchChat } = useQuery(
    CORRESPONDENCE_AI_CHAT_BY_ID,
    { variables: { _id: chatId ?? '' }, skip: !chatId, fetchPolicy: 'network-only' }
  );
  const [deleteChat] = useMutation(DELETE_CORRESPONDENCE_AI_CHAT);
  const stream = useChatStream();

  const [listOpen, setListOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const messages = (chatId ? chatData?.correspondenceAiChatById?.messages ?? [] : []).filter(
    Boolean
  ) as Message[];

  useEffect(() => {
    const element = scrollRef.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [messages.length, stream.text, stream.tools.length, pending]);

  const openChat = (id: string | null) => {
    setListOpen(false);
    if (stream.streaming) stream.stop();
    setPending(null);
    setError(null);
    setPageParams({ chatId: id ?? undefined });
  };

  const ask = (text: string) => {
    const question = text.trim();
    if (!question || stream.streaming) return;
    setDraft('');
    setError(null);
    setPending(question);
    let activeId = chatId;
    stream.send({
      chatId,
      message: question,
      onChat: id => {
        if (id !== activeId) {
          activeId = id;
          setPageParams({ chatId: id });
        }
      },
      onDone: async event => {
        setWarning(event.warning);
        await Promise.all([refetchChat({ _id: event.chatId }), refetchList()]);
        setPending(null);
      },
      onError: message => {
        setError(message);
        setDraft(question);
        setPending(null);
        refetchList();
      },
    });
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteChat({ variables: { _id: id } });
      if (id === chatId) openChat(null);
      refetchList();
    } catch (e) {
      toast.error((e as Error).message, 5);
    }
  };

  if (statusLoading) {
    return (
      <div className="correspondence-ai-chat-spin">
        <Spin size="large" />
      </div>
    );
  }
  const status = statusData?.correspondenceAiStatus;
  if (!status?.configured) {
    return (
      <Empty
        image={<RobotOutlined className="correspondence-ai-chat-empty-icon" />}
        description="The AI assistant is not configured on this server."
      />
    );
  }

  const chats = (listData?.correspondenceAiChats ?? []).filter(Boolean);
  const showWelcome = !chatId && !pending;
  const currentTitle =
    (chatId && chats.find(chat => chat!._id === chatId)?.title) || 'New chat';

  const chatList = (
    <div className="correspondence-ai-chat-list-panel">
      <div className="correspondence-ai-chat-list-items">
        {chats.length === 0 ? (
          <div className="correspondence-ai-chat-muted">No chats yet</div>
        ) : (
          chats.map(chat => (
            <div
              key={chat!._id!}
              className={`correspondence-ai-chat-list-item${chat!._id === chatId ? ' active' : ''}`}
              onClick={() => openChat(chat!._id!)}
              onKeyDown={e => e.key === 'Enter' && openChat(chat!._id!)}
              role="button"
              tabIndex={0}
            >
              <div className="correspondence-ai-chat-list-item-title">{chat!.title}</div>
              <div className="correspondence-ai-chat-list-item-date">
                {dayjs(Number(chat!.updatedAt)).format('DD MMM, HH:mm')}
              </div>
              <Popconfirm
                title="Delete this chat?"
                okText="Delete"
                onConfirm={e => {
                  e?.stopPropagation();
                  handleDelete(chat!._id!);
                }}
                onCancel={e => e?.stopPropagation()}
              >
                <Button
                  type="text"
                  size="small"
                  icon={<DeleteOutlined />}
                  className="correspondence-ai-chat-list-item-delete"
                  title="Delete chat"
                  onClick={e => e.stopPropagation()}
                />
              </Popconfirm>
            </div>
          ))
        )}
      </div>
      <div className="correspondence-ai-chat-muted correspondence-ai-chat-retention">Chats are private and kept for 90 days.</div>
    </div>
  );

  return (
    <div className="correspondence-ai-chat">
      <div className="correspondence-ai-chat-main">
        <div className="correspondence-ai-chat-header">
          <div className="correspondence-ai-chat-header-title">{currentTitle}</div>
          <Space size={8}>
            <Popover
              trigger="click"
              placement="bottomRight"
              open={listOpen}
              onOpenChange={setListOpen}
              content={chatList}
              arrow={false}
            >
              <Button icon={<HistoryOutlined />}>Chats</Button>
            </Popover>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => openChat(null)}>
              New
            </Button>
          </Space>
        </div>
        <div className="correspondence-ai-chat-messages" ref={scrollRef}>
          {showWelcome ? (
            <div className="correspondence-ai-chat-welcome">
              <RobotOutlined className="correspondence-ai-chat-empty-icon" />
              <h3>Ask about the correspondence</h3>
              <p className="correspondence-ai-chat-muted">
                {status.queriesConfigured
                  ? 'The assistant answers from what your permissions let you see, without phone numbers and CNICs. It can only read. Check important answers in the conversations before acting on them.'
                  : 'Data queries are not configured on this server, so the assistant can only help with general questions.'}
              </p>
              {status.queriesConfigured ? (
                <div className="correspondence-ai-chat-examples">
                  {EXAMPLES.map(example => (
                    <Button key={example} onClick={() => ask(example)}>
                      {example}
                    </Button>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          {chatLoading && !messages.length ? (
            <div className="correspondence-ai-chat-spin">
              <Spin />
            </div>
          ) : null}

          {messages.map((message, index) => (
             
            <MessageBubble key={index} message={message} />
          ))}

          {pending ? (
            <>
              <div className="correspondence-ai-chat-message correspondence-ai-chat-message-user">
                <div className="correspondence-ai-chat-bubble">
                  <PlainText text={pending} />
                </div>
              </div>
              <div className="correspondence-ai-chat-message correspondence-ai-chat-message-assistant">
                <RobotOutlined className="correspondence-ai-chat-avatar" />
                <div className="correspondence-ai-chat-bubble">
                  {stream.tools.length ? (
                    <div className="correspondence-ai-chat-tools">
                      {stream.tools.map((tool, index) => (
                         
                        <Tag
                          key={index}
                          color={tool.status === 'error' ? 'orange' : undefined}
                          icon={tool.status === 'running' ? <LoadingOutlined /> : <DatabaseOutlined />}
                        >
                          {toolLabel(tool)}
                        </Tag>
                      ))}
                    </div>
                  ) : null}
                  {stream.text ? (
                    <MarkdownText text={stream.text} showImages={false} />
                  ) : (
                    <span className="correspondence-ai-chat-muted">
                      <LoadingOutlined /> Thinking…
                    </span>
                  )}
                  {stream.views.length ? <Views views={stream.views} /> : null}
                </div>
              </div>
            </>
          ) : null}
        </div>

        {error ? (
          <Alert type="error" showIcon closable message={error} onClose={() => setError(null)} className="correspondence-ai-chat-alert" />
        ) : null}
        {warning ? (
          <Alert type="warning" showIcon closable message={warning} onClose={() => setWarning(null)} className="correspondence-ai-chat-alert" />
        ) : null}

        <div className="correspondence-ai-chat-input">
          <Input.TextArea
            dir="auto"
            value={draft}
            onChange={e => setDraft(e.target.value)}
            onPressEnter={e => {
              if (!e.shiftKey) {
                e.preventDefault();
                ask(draft);
              }
            }}
            placeholder="Ask a question about conversations, people, issue categories… (Shift+Enter for a new line)"
            autoSize={{ minRows: 3, maxRows: 10 }}
            maxLength={CORRESPONDENCE_AI_MAX_MESSAGE_LENGTH}
            disabled={stream.streaming}
          />
          {stream.streaming ? (
            <Button
              icon={<StopOutlined />}
              onClick={() => {
                stream.stop();
                setPending(null);
                refetchList();
              }}
              title="Stop"
            />
          ) : (
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={() => ask(draft)}
              disabled={!draft.trim()}
              title="Send"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default AiAssistantPage;
