import React from 'react';
import dayjs from 'dayjs';
import { Space, Tag } from 'antd';

import {
  ConversationStatus,
  ConversationStatusNames,
  type ConversationStatusValue,
} from 'meteor/idreesia-common/constants/correspondence';

import { default as paths } from '../submodule-paths';

const toDate = (value?: string | null) => (value ? dayjs(Number(value)) : null);

export const formatDateTime = (value?: string | null) =>
  toDate(value)?.format('DD MMM YYYY h:mm A') ?? '';
export const formatDate = (value?: string | null) => toDate(value)?.format('DD MMM YYYY') ?? '';
export const formatTime = (value?: string | null) => toDate(value)?.format('h:mm A') ?? '';

export const ConversationStatusTag = ({ value }: { value: string }) => (
  <Tag color={value === ConversationStatus.ACTIVE ? 'green' : undefined}>
    {ConversationStatusNames[value as ConversationStatusValue] ?? value}
  </Tag>
);

interface ThreadSummary {
  _id: string;
  status: string;
  inboxName?: string | null;
  issueCategory?: { name: string } | null;
}

/** What a conversation is about. While it is active, says which are closed. */
export const CategoryTags = ({
  conversation,
}: {
  conversation: { status: string; threads: ThreadSummary[] };
}) => (
  <Space size={[4, 4]} wrap>
    {conversation.threads.map(thread => {
      const isClosed =
        conversation.status === ConversationStatus.ACTIVE &&
        thread.status === ConversationStatus.CLOSED;
      return (
        <Tag
          key={thread._id}
          color={isClosed ? undefined : 'blue'}
          title={thread.inboxName ?? undefined}
        >
          {thread.issueCategory?.name}
          {isClosed ? ' (closed)' : ''}
        </Tag>
      );
    })}
  </Space>
);

/** The inboxes the threads are in, each once. */
export const inboxNames = (threads: ThreadSummary[]) =>
  [...new Set(threads.map(thread => thread.inboxName).filter(Boolean))].join(', ');

/**
 * Where a conversation opens: an active one in the inbox being browsed, if
 * any. A closed one is in no inbox.
 */
export const pathToConversation = (
  conversation: { _id: string; status: string },
  inboxId?: string
) =>
  paths.conversationPath(
    conversation._id,
    conversation.status === ConversationStatus.ACTIVE ? inboxId : undefined
  );

/**
 * Whether the inbox being browsed still has something to do in a conversation
 * after one of its threads moved to another inbox.
 */
export const staysInInbox = (
  threads: Array<{ _id: string; status: string; inboxId: string }>,
  moved: { threadId: string; toInboxId: string },
  inboxId?: string
) =>
  moved.toInboxId === inboxId ||
  threads.some(
    thread =>
      thread._id !== moved.threadId &&
      thread.inboxId === inboxId &&
      thread.status === ConversationStatus.ACTIVE
  );

const ARABIC_SCRIPT = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;

/** For text that may be Urdu: adds the Nastaliq font when it is. Use with dir="auto". */
export const scriptClass = (text?: string | null) =>
  text && ARABIC_SCRIPT.test(text) ? 'correspondence-urdu' : '';

/** Text as it was typed. Each line gets the direction and font of its own language. */
export const PlainText = ({ text, className = '' }: { text: string; className?: string }) => (
  <div className={`correspondence-text ${className}`}>
    {text.split('\n').map((line, index) => (
      // Lines are never reordered, so the index is a stable key.
      <div key={index} dir="auto" className={scriptClass(line)}>
        {line || <br />}
      </div>
    ))}
  </div>
);
