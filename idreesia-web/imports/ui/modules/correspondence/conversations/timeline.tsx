import React from 'react';

import {
  ConversationActionType,
  ConversationActorType,
  ConversationEntryKind,
  MessageDirection,
} from 'meteor/idreesia-common/constants/correspondence';
import type { CorrespondenceThreadTimelineQuery } from 'meteor/idreesia-common/types/client-operations';

import { PlainText, formatDate, formatDateTime, formatTime } from './display';
import FileAttachment from './file-attachment';

export type TimelineEntry = NonNullable<
  CorrespondenceThreadTimelineQuery['correspondenceThreadTimeline']
>[number];

// Up to this long after it was received or sent, a message was simply recorded
// at the time, so only one time is shown.
const RECORDED_LATE_MS = 10 * 60 * 1000;

const actorName = (entry: TimelineEntry) =>
  entry.actorType === ConversationActorType.SYSTEM
    ? 'The system'
    : (entry.createdByName ?? 'Someone');

const describeAction = (entry: TimelineEntry) => {
  const who = actorName(entry);
  const questionnaires = entry.questionnaireNames?.join(', ');
  switch (entry.actionType) {
    case ConversationActionType.STARTED:
      return `${who} started this in ${entry.inboxName} under ${entry.categoryName}`;
    case ConversationActionType.FORWARDED:
      return `${who} forwarded this from ${entry.fromInboxName} to ${entry.toInboxName}`;
    case ConversationActionType.CLOSED:
      return `${who} closed this`;
    case ConversationActionType.REOPENED:
      return `${who} reopened this`;
    case ConversationActionType.CATEGORY_CHANGED:
      return `${who} changed the issue category from ${entry.fromCategoryName} to ${entry.toCategoryName}`;
    case ConversationActionType.FOLLOWED_UP:
      return `The caller followed up, recorded by ${who}`;
    case ConversationActionType.NOTE_ADDED:
      return `${who} added a note`;
    case ConversationActionType.INFORMATION_REQUESTED:
      return `${who} asked ${entry.toInboxName} to get information for ${entry.fromInboxName}: ${questionnaires}`;
    case ConversationActionType.INFORMATION_PROVIDED:
      return `${who} filled in ${questionnaires} and sent this back from ${entry.fromInboxName} to ${entry.toInboxName}`;
    case ConversationActionType.INFORMATION_NOT_PROVIDED:
      return `${who} sent this back from ${entry.fromInboxName} to ${entry.toInboxName} without ${questionnaires}`;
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

/** Everything that happened in a thread, in order, with a line per day. */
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
