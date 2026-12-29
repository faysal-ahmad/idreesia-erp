import React from 'react';
import dayjs from 'dayjs';
import MarkdownIt from 'markdown-it';
import { Tag } from 'antd';

import {
  ConversationState,
  ConversationStateNames,
  type ConversationStateValue,
} from 'meteor/idreesia-common/constants/correspondence';

const toDate = (value?: string | null) => (value ? dayjs(Number(value)) : null);

export const formatDateTime = (value?: string | null) =>
  toDate(value)?.format('DD MMM YYYY h:mm A') ?? '';
export const formatDate = (value?: string | null) => toDate(value)?.format('DD MMM YYYY') ?? '';
export const formatTime = (value?: string | null) => toDate(value)?.format('h:mm A') ?? '';

export const stateName = (value?: string | null) =>
  ConversationStateNames[value as ConversationStateValue] ?? value ?? '';

/** One started from a letter has no issue category. */
export const issueCategoryName = ({
  issueCategory,
}: {
  issueCategory?: { name: string } | null;
}) => issueCategory?.name ?? 'No Issue Category';

const STATE_COLORS: Record<string, string> = {
  [ConversationState.PENDING_RESPONSE]: 'blue',
  [ConversationState.INFORMATION_REQUESTED]: 'orange',
  [ConversationState.RESPONSE_AVAILABLE]: 'green',
  [ConversationState.PENDING_FOLLOWUP]: 'purple',
};

export const StateTag = ({ value }: { value: string }) => (
  <Tag color={STATE_COLORS[value]}>{stateName(value)}</Tag>
);

export const CallerFollowedUpTag = ({ at }: { at?: string | null }) =>
  at ? (
    <Tag color="gold" title={formatDateTime(at)}>
      Caller followed up
    </Tag>
  ) : null;

/** The day to follow up, marked when it has passed. */
export const FollowUpDate = ({ value }: { value?: string | null }) =>
  value ? (
    <>
      {formatDate(value)}{' '}
      {dayjs(Number(value)).isBefore(dayjs(), 'day') ? <Tag color="red">Overdue</Tag> : null}
    </>
  ) : null;

/** e.g. "2 weeks" */
export const durationText = ({ count, unit }: { count: number; unit: string }) =>
  `${count} ${unit}${count === 1 ? '' : 's'}`;

const ARABIC_SCRIPT = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;

/** For text that may be Urdu: adds the Nastaliq font when it is. Use with dir="auto". */
export const scriptClass = (text?: string | null) =>
  text && ARABIC_SCRIPT.test(text) ? 'correspondence-urdu' : '';

/** Whether it is mainly Urdu, going by its first letter. */
export const startsInUrdu = (text?: string | null) => {
  const firstLetter = text?.match(/[A-Za-z\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/);
  return !!firstLetter && ARABIC_SCRIPT.test(firstLetter[0]);
};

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

// Bold and italics only. Everything else, HTML included, is shown as it is.
const markdown = new MarkdownIt('zero').enable(['emphasis', 'escape']);

/** The text of a message. Like PlainText, each line has its own direction and font. */
export const MessageText = ({ text }: { text: string }) => (
  <div className="correspondence-text">
    {text
      .split('\n')
      .map((line, index) =>
        line ? (
          <div
            key={index}
            dir="auto"
            className={scriptClass(line)}
            dangerouslySetInnerHTML={{ __html: markdown.renderInline(line) }}
          />
        ) : (
          <br key={index} />
        )
      )}
  </div>
);
