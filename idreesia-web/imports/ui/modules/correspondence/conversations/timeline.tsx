import React from 'react';

import {
  ConversationActionType,
  ConversationActorType,
  ConversationEntryKind,
  MessageDirection,
} from 'meteor/idreesia-common/constants/correspondence';
import type { CorrespondenceConversationQuery } from 'meteor/idreesia-common/types/client-operations';

import { PlainText, formatDate, formatDateTime, formatTime } from './display';
import FileAttachment from './file-attachment';

export type TimelineEntry = NonNullable<
  CorrespondenceConversationQuery['correspondenceConversationTimeline']
>[number];

// Up to this long after it was received or sent, a message was simply recorded
// at the time, so only one time is shown.
const RECORDED_LATE_MS = 10 * 60 * 1000;

const actorName = (entry: TimelineEntry) =>
  entry.actorType === ConversationActorType.SYSTEM
    ? 'The system'
    : (entry.createdByName ?? 'Someone');

const names = (categories?: Array<{ name: string }> | null) =>
  (categories ?? []).map(category => category.name).join(', ');

const describeAction = (entry: TimelineEntry) => {
  const who = actorName(entry);
  const added = names(entry.categoriesAdded);
  const removed = names(entry.categoriesRemoved);
  switch (entry.actionType) {
    case ConversationActionType.STARTED:
      return `${who} started the conversation in ${entry.inboxName}${
        added ? ` under ${added}` : ''
      }`;
    case ConversationActionType.FORWARDED:
      return `${who} forwarded this from ${entry.fromInboxName} to ${entry.toInboxName}`;
    case ConversationActionType.CLOSED:
      return `${who} closed the conversation`;
    case ConversationActionType.REOPENED:
      return `${who} reopened the conversation`;
    case ConversationActionType.CATEGORIES_CHANGED:
      return `${who} ${[added && `added ${added}`, removed && `removed ${removed}`]
        .filter(Boolean)
        .join(' and ')}`;
    case ConversationActionType.NOTE_ADDED:
      return `${who} added a note`;
    default:
      return `${who}: ${entry.actionType}`;
  }
};

const Action = ({ entry }: { entry: TimelineEntry }) => (
  <div className="correspondence-action">
    <div>
      {describeAction(entry)} · {formatTime(entry.createdAt)}
    </div>
    {entry.note ? <PlainText text={entry.note} className="correspondence-note" /> : null}
  </div>
);

const Message = ({ entry }: { entry: TimelineEntry }) => {
  const isSent = entry.direction === MessageDirection.SENT;
  const recordedLate =
    Number(entry.createdAt) - Number(entry.messageDate ?? entry.createdAt) > RECORDED_LATE_MS;
  const verb = isSent ? 'Sent' : 'Received';
  return (
    <div
      className={`correspondence-message-row ${isSent ? 'correspondence-message-row-sent' : ''}`}
    >
      <div className="correspondence-message">
        {entry.text ? <PlainText text={entry.text} /> : null}
        {entry.files.map(file => (
          <FileAttachment key={file._id} file={file} />
        ))}
        <div className="correspondence-message-meta">
          {recordedLate
            ? `${verb} ${formatDateTime(entry.messageDate)} · recorded by ${actorName(entry)}, ${formatDateTime(entry.createdAt)}`
            : `${verb} · recorded by ${actorName(entry)}, ${formatTime(entry.createdAt)}`}
        </div>
      </div>
    </div>
  );
};

/** Everything that happened in a conversation, in order, with a line per day. */
const Timeline = ({ entries }: { entries: TimelineEntry[] }) => (
  <>
    {entries.map((entry, index) => {
      const day = formatDate(entry.createdAt);
      const isNewDay = index === 0 || day !== formatDate(entries[index - 1].createdAt);
      return (
        <React.Fragment key={entry._id}>
          {isNewDay ? <div className="correspondence-day">{day}</div> : null}
          {entry.kind === ConversationEntryKind.MESSAGE ? (
            <Message entry={entry} />
          ) : (
            <Action entry={entry} />
          )}
        </React.Fragment>
      );
    })}
  </>
);

export default Timeline;
