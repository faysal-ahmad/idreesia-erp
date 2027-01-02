import React from 'react';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import MarkdownIt from 'markdown-it';
import { Tag } from 'antd';

import {
  ConversationState,
  ConversationStateNames,
  PeghamTokenStatus,
  PersonRelationship,
  PersonRelationshipNames,
  type ConversationStateValue,
  type PersonRelationshipValue,
} from 'meteor/idreesia-common/constants/correspondence';

import { default as paths } from '../submodule-paths';

dayjs.extend(relativeTime);

const toDate = (value?: string | null) => (value ? dayjs(Number(value)) : null);

export const formatDateTime = (value?: string | null) =>
  toDate(value)?.format('DD MMM YYYY h:mm A') ?? '';
export const formatDate = (value?: string | null) => toDate(value)?.format('DD MMM YYYY') ?? '';
export const formatTime = (value?: string | null) => toDate(value)?.format('h:mm A') ?? '';
/** e.g. "2 months ago" */
export const timeAgo = (value?: string | null) => toDate(value)?.fromNow() ?? '';

export const stateName = (value?: string | null) =>
  ConversationStateNames[value as ConversationStateValue] ?? value ?? '';

/** One started from a letter can be without an issue category. */
export const issueCategoryNames = ({
  issueCategories,
}: {
  issueCategories: Array<{ name: string }>;
}) => issueCategories.map(category => category.name).join(', ') || 'No Issue Category';

interface Relationship {
  relationship: string;
  description?: string | null;
}

/** e.g. "Child"; for "other", its description. */
export const relationshipName = ({ relationship, description }: Relationship) =>
  relationship === PersonRelationship.OTHER && description
    ? description
    : (PersonRelationshipNames[relationship as PersonRelationshipValue] ?? relationship);

interface TwoPeople {
  personWithIssue?: { _id: string; name: string } | null;
  personReporting?: { _id: string; name: string } | null;
}

/** The one who reported it, when that isn't the person with the issue. */
export const otherReporter = <T extends TwoPeople>({
  personWithIssue,
  personReporting,
}: T): T['personReporting'] | null =>
  personReporting && personReporting._id !== personWithIssue?._id ? personReporting : null;

interface ConversationPersonProps {
  conversation: TwoPeople;
  /** The person whose page this is on, who needs no link. */
  currentPersonId?: string;
}

/** The person with the issue, and below it who reported it for them, with links to their pages. */
export const ConversationPerson = ({ conversation, currentPersonId }: ConversationPersonProps) => {
  const nameOf = (person: { _id: string; name: string }) =>
    person._id === currentPersonId ? (
      <bdi>{person.name}</bdi>
    ) : (
      <Link to={paths.personPath(person._id)}>
        <bdi>{person.name}</bdi>
      </Link>
    );
  const reporter = otherReporter(conversation);
  return (
    <>
      <div dir="auto">
        {conversation.personWithIssue ? nameOf(conversation.personWithIssue) : null}
      </div>
      {reporter ? <div className="correspondence-meta">Reported by {nameOf(reporter)}</div> : null}
    </>
  );
};

const STATE_COLORS: Record<string, string> = {
  [ConversationState.PENDING_RESPONSE]: 'blue',
  [ConversationState.INFORMATION_REQUESTED]: 'orange',
  [ConversationState.RESPONSE_AVAILABLE]: 'green',
  [ConversationState.PENDING_FOLLOWUP]: 'purple',
};

export const StateTag = ({ value }: { value: string }) => (
  <Tag color={STATE_COLORS[value]}>{stateName(value)}</Tag>
);

const TOKEN_STATUSES: Record<string, { label: string; color?: string }> = {
  [PeghamTokenStatus.PENDING]: { label: 'Pending', color: 'blue' },
  [PeghamTokenStatus.CLOSED]: { label: 'Closed', color: 'green' },
  [PeghamTokenStatus.CANCELLED]: { label: 'Cancelled' },
};

export const PeghamTokenStatusTag = ({ value }: { value: string }) => (
  <Tag color={TOKEN_STATUSES[value]?.color}>{TOKEN_STATUSES[value]?.label ?? value}</Tag>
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
