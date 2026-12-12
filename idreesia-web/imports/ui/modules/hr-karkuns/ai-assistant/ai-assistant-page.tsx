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

import { HR_KARKUN_AI_MAX_MESSAGE_LENGTH } from 'meteor/idreesia-common/constants/hr/karkun-ai';
import { useBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import type { HrKarkunAiConversationByIdQuery } from 'meteor/idreesia-common/types/client-operations';

import {
  DELETE_HR_KARKUN_AI_CONVERSATION,
  HR_KARKUN_AI_CONVERSATION_BY_ID,
  HR_KARKUN_AI_CONVERSATIONS,
  HR_KARKUN_AI_STATUS,
} from './gql';
import MarkdownText from '../common/markdown/markdown-text';
import KarkunCards from './karkun-cards';
import QueryResultView from './query-result-view';
import useChatStream, { type ChatView, type ToolActivity } from './use-chat-stream';

type Conversation = NonNullable<HrKarkunAiConversationByIdQuery['hrKarkunAiConversationById']>;
type Message = NonNullable<NonNullable<Conversation['messages']>[number]>;
type MessageView = NonNullable<NonNullable<Message['views']>[number]>;

const EXAMPLES = [
  'How many karkuns are there in each team?',
  'Which karkuns were absent most often this month?',
  'Which shifts have no team assigned?',
  'Which duties have karkuns missing a mandatory competence?',
];

const toolLabel = (tool: ToolActivity) => {
  if (tool.status === 'running') return `Querying ${tool.collection}…`;
  if (tool.status === 'error') return `${tool.collection}: query failed, retrying`;
  return `${tool.collection}: ${tool.rowCount ?? 0} row${tool.rowCount === 1 ? '' : 's'}`;
};

/** What the assistant chose to show below its answer: query results and karkun cards. */
const Views = ({ views }: { views: Array<ChatView | MessageView> }) => (
  <>
    {views.map((view, index) =>
      view.type === 'karkun' ? (
        <KarkunCards
          key={`karkun-${index}`}
          personIds={(view.personIds ?? []).filter((id): id is string => !!id)}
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
    <div className="karkun-ai-chat-message karkun-ai-chat-message-user">
      <div className="karkun-ai-chat-bubble">{message.content}</div>
    </div>
  ) : (
    <div className="karkun-ai-chat-message karkun-ai-chat-message-assistant">
      <RobotOutlined className="karkun-ai-chat-avatar" />
      <div className="karkun-ai-chat-bubble">
        <MarkdownText text={message.content ?? ''} />
        {message.views?.length ? <Views views={message.views.filter(view => view?.resultId || view?.personIds?.length) as MessageView[]} /> : null}
      </div>
    </div>
  );

/**
 * AI Assistant: ask questions about karkun data in plain language. The assistant
 * answers from queries it runs itself, limited to what the user's own HR - Karkuns
 * permissions allow (enforced on the server). Conversations are private to
 * their owner and kept for 90 days after the last message.
 */
const AiAssistantPage = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['HR - Karkuns', 'AI Assistant']);
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: ['conversationId'],
  });
  const conversationId = (queryParams.conversationId as string) || null;

  const { data: statusData, loading: statusLoading } = useQuery(HR_KARKUN_AI_STATUS);
  const { data: listData, refetch: refetchList } = useQuery(HR_KARKUN_AI_CONVERSATIONS);
  const { data: conversationData, loading: conversationLoading, refetch: refetchConversation } = useQuery(
    HR_KARKUN_AI_CONVERSATION_BY_ID,
    { variables: { _id: conversationId ?? '' }, skip: !conversationId, fetchPolicy: 'network-only' }
  );
  const [deleteConversation] = useMutation(DELETE_HR_KARKUN_AI_CONVERSATION);
  const stream = useChatStream();

  const [listOpen, setListOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const messages = (conversationId ? conversationData?.hrKarkunAiConversationById?.messages ?? [] : []).filter(
    Boolean
  ) as Message[];

  useEffect(() => {
    const element = scrollRef.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [messages.length, stream.text, stream.tools.length, pending]);

  const openConversation = (id: string | null) => {
    setListOpen(false);
    if (stream.streaming) stream.stop();
    setPending(null);
    setError(null);
    setPageParams({ conversationId: id ?? undefined });
  };

  const ask = (text: string) => {
    const question = text.trim();
    if (!question || stream.streaming) return;
    setDraft('');
    setError(null);
    setPending(question);
    let activeId = conversationId;
    stream.send({
      conversationId,
      message: question,
      onConversation: id => {
        if (id !== activeId) {
          activeId = id;
          setPageParams({ conversationId: id });
        }
      },
      onDone: async event => {
        setWarning(event.warning);
        await Promise.all([refetchConversation({ _id: event.conversationId }), refetchList()]);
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
      await deleteConversation({ variables: { _id: id } });
      if (id === conversationId) openConversation(null);
      refetchList();
    } catch (e) {
      toast.error((e as Error).message, 5);
    }
  };

  if (statusLoading) {
    return (
      <div className="karkun-ai-chat-spin">
        <Spin size="large" />
      </div>
    );
  }
  const status = statusData?.hrKarkunAiStatus;
  if (!status?.configured) {
    return (
      <Empty
        image={<RobotOutlined className="karkun-ai-chat-empty-icon" />}
        description="The AI assistant is not configured on this server."
      />
    );
  }

  const conversations = (listData?.hrKarkunAiConversations ?? []).filter(Boolean);
  const showWelcome = !conversationId && !pending;
  const currentTitle =
    (conversationId && conversations.find(conversation => conversation!._id === conversationId)?.title) ||
    'New conversation';

  const conversationList = (
    <div className="karkun-ai-chat-conversation-panel">
      <div className="karkun-ai-chat-conversations">
        {conversations.length === 0 ? (
          <div className="karkun-ai-chat-muted">No conversations yet</div>
        ) : (
          conversations.map(conversation => (
            <div
              key={conversation!._id!}
              className={`karkun-ai-chat-conversation${conversation!._id === conversationId ? ' active' : ''}`}
              onClick={() => openConversation(conversation!._id!)}
              onKeyDown={e => e.key === 'Enter' && openConversation(conversation!._id!)}
              role="button"
              tabIndex={0}
            >
              <div className="karkun-ai-chat-conversation-title">{conversation!.title}</div>
              <div className="karkun-ai-chat-conversation-date">
                {dayjs(Number(conversation!.updatedAt)).format('DD MMM, HH:mm')}
              </div>
              <Popconfirm
                title="Delete this conversation?"
                okText="Delete"
                onConfirm={e => {
                  e?.stopPropagation();
                  handleDelete(conversation!._id!);
                }}
                onCancel={e => e?.stopPropagation()}
              >
                <Button
                  type="text"
                  size="small"
                  icon={<DeleteOutlined />}
                  className="karkun-ai-chat-conversation-delete"
                  title="Delete conversation"
                  onClick={e => e.stopPropagation()}
                />
              </Popconfirm>
            </div>
          ))
        )}
      </div>
      <div className="karkun-ai-chat-muted karkun-ai-chat-retention">Conversations are private and kept for 90 days.</div>
    </div>
  );

  return (
    <div className="karkun-ai-chat">
      <div className="karkun-ai-chat-main">
        <div className="karkun-ai-chat-header">
          <div className="karkun-ai-chat-header-title">{currentTitle}</div>
          <Space size={8}>
            <Popover
              trigger="click"
              placement="bottomRight"
              open={listOpen}
              onOpenChange={setListOpen}
              content={conversationList}
              arrow={false}
            >
              <Button icon={<HistoryOutlined />}>Conversations</Button>
            </Popover>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => openConversation(null)}>
              New
            </Button>
          </Space>
        </div>
        <div className="karkun-ai-chat-messages" ref={scrollRef}>
          {showWelcome ? (
            <div className="karkun-ai-chat-welcome">
              <RobotOutlined className="karkun-ai-chat-empty-icon" />
              <h3>Ask about karkun data</h3>
              <p className="karkun-ai-chat-muted">
                {status.queriesConfigured
                  ? 'The assistant answers from the karkun data your permissions let you see. Check important figures before acting on them.'
                  : 'Data queries are not configured on this server, so the assistant can only help with general questions.'}
              </p>
              {status.queriesConfigured ? (
                <div className="karkun-ai-chat-examples">
                  {EXAMPLES.map(example => (
                    <Button key={example} onClick={() => ask(example)}>
                      {example}
                    </Button>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          {conversationLoading && !messages.length ? (
            <div className="karkun-ai-chat-spin">
              <Spin />
            </div>
          ) : null}

          {messages.map((message, index) => (
             
            <MessageBubble key={index} message={message} />
          ))}

          {pending ? (
            <>
              <div className="karkun-ai-chat-message karkun-ai-chat-message-user">
                <div className="karkun-ai-chat-bubble">{pending}</div>
              </div>
              <div className="karkun-ai-chat-message karkun-ai-chat-message-assistant">
                <RobotOutlined className="karkun-ai-chat-avatar" />
                <div className="karkun-ai-chat-bubble">
                  {stream.tools.length ? (
                    <div className="karkun-ai-chat-tools">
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
                    <MarkdownText text={stream.text} />
                  ) : (
                    <span className="karkun-ai-chat-muted">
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
          <Alert type="error" showIcon closable message={error} onClose={() => setError(null)} className="karkun-ai-chat-alert" />
        ) : null}
        {warning ? (
          <Alert type="warning" showIcon closable message={warning} onClose={() => setWarning(null)} className="karkun-ai-chat-alert" />
        ) : null}

        <div className="karkun-ai-chat-input">
          <Input.TextArea
            value={draft}
            onChange={e => setDraft(e.target.value)}
            onPressEnter={e => {
              if (!e.shiftKey) {
                e.preventDefault();
                ask(draft);
              }
            }}
            placeholder="Ask a question about karkuns, teams, duty attendance, quality records… (Shift+Enter for a new line)"
            autoSize={{ minRows: 3, maxRows: 10 }}
            maxLength={HR_KARKUN_AI_MAX_MESSAGE_LENGTH}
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
