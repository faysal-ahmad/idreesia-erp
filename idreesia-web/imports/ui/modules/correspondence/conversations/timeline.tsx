import React from 'react';

import {
  ConversationActionType,
  ConversationActorType,
  ConversationEntryKind,
  ConversationSource,
  MessageDirection,
  QuestionnaireType,
} from 'meteor/idreesia-common/constants/correspondence';
import type { CorrespondenceConversationTimelineQuery } from 'meteor/idreesia-common/types/client-operations';

import { hasText, noteTexts, responseTexts } from '../common/language-texts';
import { MessageView, NoteView, ResponseView } from '../common/language-view';
import {
  durationText,
  formatDate,
  formatDateTime,
  formatTime,
  MessageText,
  stateName,
} from './display';

const RESPONSES: string[] = [
  ConversationActionType.RESPONSE_ADDED,
  ConversationActionType.RESPONSE_CHANGED,
];

export type TimelineEntry = NonNullable<
  CorrespondenceConversationTimelineQuery['correspondenceConversationTimeline']
>[number];

/** The answers to a profile questionnaire. Shown with the person, not on the timeline. */
export const isProfile = (entry: TimelineEntry) =>
  entry.questionnaireType === QuestionnaireType.PROFILE;

/** The latest response, if there is one: a changed one replaces the one before. */
export const latestResponse = (entries: TimelineEntry[]) =>
  entries.filter(entry => RESPONSES.includes(entry.actionType ?? '')).at(-1);

// Up to this long after it was received or sent, a message was simply recorded
// at the time, so only one time is shown.
const RECORDED_LATE_MS = 10 * 60 * 1000;

const actorName = (entry: TimelineEntry) =>
  entry.actorType === ConversationActorType.SYSTEM
    ? 'The system'
    : (entry.createdByName ?? 'Someone');

/** What the response came with besides its text. */
const responseExtras = ({ followUpAfter, tokenNumber }: TimelineEntry) =>
  [
    tokenNumber ? `, with the Pegham token ${tokenNumber}` : '',
    followUpAfter
      ? `, with a followup ${durationText(followUpAfter)} after it is delivered`
      : '',
  ].join('');

const describeAction = (entry: TimelineEntry) => {
  const who = actorName(entry);
  const questionnaires = entry.questionnaireNames?.join(', ');
  switch (entry.actionType) {
    case ConversationActionType.STARTED: {
      const under = entry.categoryNames?.length ? ` under ${entry.categoryNames.join(', ')}` : '';
      return `${who} started this${entry.source === ConversationSource.LETTER ? ' from a letter' : ''}${under}`;
    }
    case ConversationActionType.CLOSED:
      return `${who} closed this`;
    case ConversationActionType.CALLER_FOLLOWED_UP:
      return `The caller followed up, recorded by ${who}`;
    case ConversationActionType.NOTES_ADDED:
      if (entry.source === ConversationSource.LETTER) {
        return `${who} added notes from a letter by ${entry.personReportingName}`;
      }
      return entry.source === ConversationSource.CALL
        ? `${who} added notes from a call by ${entry.personReportingName}`
        : `${who} added notes`;
    case ConversationActionType.INFORMATION_REQUESTED:
      return `${who} requested information: ${questionnaires}`;
    case ConversationActionType.INFORMATION_PROVIDED:
      return `${who} filled in ${questionnaires}`;
    case ConversationActionType.INFORMATION_NOT_PROVIDED:
      return `${who} sent this back without ${questionnaires}`;
    case ConversationActionType.RESPONSE_ADDED:
      return `${who} added the response${responseExtras(entry)}`;
    case ConversationActionType.RESPONSE_CHANGED:
      return `${who} changed the response${responseExtras(entry)}${entry.followUpAfter ? '' : ', without a followup'}`;
    case ConversationActionType.RESPONSE_DELIVERED:
      return `${who} delivered the response`;
    case ConversationActionType.FOLLOW_UP_DONE:
      return `${who} followed up`;
    case ConversationActionType.TOKEN_CLOSED:
      return `${who} closed the Pegham token ${entry.tokenNumber}`;
    case ConversationActionType.TOKEN_CANCELLED:
      return `${who} cancelled the Pegham token ${entry.tokenNumber}`;
    default:
      return `${who}: ${entry.actionType}`;
  }
};

/** What the action led to, unless the action already says so. */
const describeOutcome = (entry: TimelineEntry) => {
  if (entry.followUpDate) return `. Next followup on ${formatDate(entry.followUpDate)}`;
  const isPlain =
    entry.actionType === ConversationActionType.STARTED ||
    entry.actionType === ConversationActionType.CLOSED;
  return entry.toState && entry.toState !== entry.fromState && !isPlain
    ? `. Now ${stateName(entry.toState)}`
    : '';
};

/** Whether the response of an entry was changed afterwards, before it was delivered. */
const isReplaced = (entries: TimelineEntry[], index: number) =>
  RESPONSES.includes(entries[index].actionType ?? '') &&
  entries.slice(index + 1).find(entry => RESPONSES.includes(entry.actionType ?? ''))
    ?.actionType === ConversationActionType.RESPONSE_CHANGED;

const Action = ({ entry, replaced }: { entry: TimelineEntry; replaced: boolean }) => (
  <div className="correspondence-action">
    <div>
      {describeAction(entry)}
      {describeOutcome(entry)} · {formatTime(entry.createdAt)}
    </div>
    {hasText(responseTexts(entry)) ? (
      <div
        className={`correspondence-response ${replaced ? 'correspondence-response-replaced' : ''}`}
      >
        {replaced ? <div className="correspondence-meta">Replaced by the one below</div> : null}
        <ResponseView response={entry} />
      </div>
    ) : null}
    {hasText(noteTexts(entry)) ? (
      <div className="correspondence-note">
        <NoteView note={entry} />
      </div>
    ) : null}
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
        {entry.questionnaireName ? (
          <div className="correspondence-message-title">
            <bdi>{entry.questionnaireName}</bdi>
            {entry.answeredAt ? ` · Answered on ${formatDate(entry.answeredAt)}` : ''}
          </div>
        ) : null}
        {entry.text ? <MessageText text={entry.text} /> : <MessageView message={entry} />}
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
            <Action entry={entry} replaced={isReplaced(entries, index)} />
          )}
        </React.Fragment>
      );
    })}
  </>
);

export default Timeline;
