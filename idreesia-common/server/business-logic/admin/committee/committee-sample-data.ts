import { type CommitteeFeatureKey } from 'meteor/idreesia-common/constants/organization';
import { CommitteeFeatureKeys } from 'meteor/idreesia-common/constants/organization';
import { PollQuestionType } from 'meteor/idreesia-common/constants/polls';
import {
  ProjectStatus,
  TaskPriority,
  TaskStatus,
} from 'meteor/idreesia-common/constants/projects';
import { Committees } from 'meteor/idreesia-common/server/collections/admin';
import {
  createFolder,
  uploadDocument,
} from 'meteor/idreesia-common/server/business-logic/dms';
import {
  reactToDiscussionMessage,
  sendDiscussionMessage,
  setDiscussionMessagePinned,
} from 'meteor/idreesia-common/server/business-logic/discussions';
import {
  completeMeeting,
  createActionItem,
  createMeeting,
  setMinutes,
} from 'meteor/idreesia-common/server/business-logic/meetings';
import { createPoll, openPoll } from 'meteor/idreesia-common/server/business-logic/polls';
import {
  createProject,
  createTask,
  setTaskStatus,
} from 'meteor/idreesia-common/server/business-logic/projects';

import type { CommitteeDoc } from './types';

/*
 * Sample records for a newly created committee, so its features have
 * something to show. Everything is created by the user creating the
 * committee; no people are added, so nothing is assigned to anyone and no
 * one is notified. Members gets no sample data.
 */

const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;

/** `days` from today (negative for the past), at the given hour. */
const dayAt = (days: number, hour: number) => {
  const date = new Date(Date.now() + days * DAY);
  date.setHours(hour, 0, 0, 0);
  return date;
};

const addDiscussions = async (committee: CommitteeDoc, userId: string) => {
  const workspaceId = committee.discussionsWorkspaceId!;
  const user = { _id: userId };

  const welcome = await sendDiscussionMessage(
    workspaceId,
    user,
    `Welcome to the *${committee.name}* discussion. Use it for anything the committee needs to talk about.`
  );
  await setDiscussionMessagePinned(workspaceId, user, welcome, true);

  const question = await sendDiscussionMessage(
    workspaceId,
    user,
    'Which day works best for our regular meeting?'
  );
  await sendDiscussionMessage(workspaceId, user, 'Weekends are easiest for me.', {
    threadId: question,
  });
  await sendDiscussionMessage(workspaceId, user, 'Sunday morning, then.', {
    threadId: question,
  });
  await reactToDiscussionMessage(workspaceId, user, question, '👍', true);
};

const addMeetings = async (committee: CommitteeDoc, userId: string) => {
  const workspaceId = committee.meetingsWorkspaceId!;

  const pastStart = dayAt(-7, 10);
  const past = await createMeeting(
    {
      workspaceId,
      title: 'Kick-off Meeting',
      startsAt: pastStart,
      endsAt: new Date(pastStart.getTime() + HOUR),
      location: 'Committee Room',
      description: `The first meeting of the ${committee.name} committee.`,
      agenda: [
        { title: 'Introductions', durationMinutes: 10 },
        { title: 'Goals for the year', durationMinutes: 30 },
        { title: 'Next steps', durationMinutes: 20 },
      ],
    },
    userId
  );
  await completeMeeting(past._id, userId);
  await setMinutes(
    past._id,
    [
      'Introductions',
      '- Everyone introduced themselves and their role.',
      '',
      'Goals for the year',
      '- Agreed on three goals, to be written up before the next meeting.',
      '',
      'Next steps',
      '- Meet again next week to review the written goals.',
    ].join('\n'),
    userId
  );
  await createActionItem(
    {
      meetingId: past._id,
      title: 'Write up the goals for the year',
      dueDate: dayAt(3, 17),
      agendaItemId: past.agenda[1]?._id,
    },
    userId
  );

  const nextStart = dayAt(7, 10);
  await createMeeting(
    {
      workspaceId,
      title: 'Monthly Review',
      startsAt: nextStart,
      endsAt: new Date(nextStart.getTime() + HOUR),
      location: 'Committee Room',
      agenda: [
        { title: 'Review of the written goals', durationMinutes: 30 },
        { title: 'Progress on projects', durationMinutes: 20 },
        { title: 'Any other business', durationMinutes: 10 },
      ],
    },
    userId
  );
};

const addPolls = async (committee: CommitteeDoc, userId: string) => {
  const workspaceId = committee.pollsWorkspaceId!;

  const open = await createPoll(
    {
      workspaceId,
      title: 'Meeting Schedule',
      description: 'Help us pick the best time for our regular meetings.',
      closesAt: dayAt(14, 23),
      questions: [
        {
          text: 'Which day suits you best?',
          type: PollQuestionType.SINGLE,
          options: [
            { text: 'Friday' },
            { text: 'Saturday' },
            { text: 'Sunday' },
          ],
        },
        {
          text: 'Which times can you make?',
          type: PollQuestionType.MULTIPLE,
          options: [
            { text: 'Morning' },
            { text: 'Afternoon' },
            { text: 'Evening' },
          ],
        },
      ],
    },
    userId
  );
  await openPoll(open._id, userId);

  await createPoll(
    {
      workspaceId,
      title: 'Annual Event Theme',
      description: 'A draft poll: edit the options, then open it for voting.',
      closesAt: dayAt(30, 23),
      questions: [
        {
          text: 'Which theme should the annual event have?',
          options: [
            { text: 'Service' },
            { text: 'Community' },
            { text: 'Learning' },
          ],
        },
      ],
    },
    userId
  );
};

const addProjects = async (committee: CommitteeDoc, userId: string) => {
  const workspaceId = committee.projectsWorkspaceId!;

  const active = await createProject(
    {
      workspaceId,
      title: 'Annual Event',
      objective: 'Plan and hold the committee’s annual event.',
      status: ProjectStatus.ACTIVE,
      startDate: dayAt(-14, 0),
      targetDate: dayAt(60, 0),
    },
    userId
  );
  const activeTasks = [
    { title: 'Book the venue', status: TaskStatus.DONE, dueDate: dayAt(-3, 17) },
    {
      title: 'Prepare the budget',
      status: TaskStatus.IN_PROGRESS,
      dueDate: dayAt(10, 17),
      priority: TaskPriority.HIGH,
    },
    { title: 'Send the invitations', dueDate: dayAt(30, 17) },
  ];
  for (const { status, ...task } of activeTasks) {
    const created = await createTask(
      { workspaceId, projectId: active._id, ...task },
      userId
    );
    if (status) await setTaskStatus(created._id, status, userId);
  }

  const planned = await createProject(
    {
      workspaceId,
      title: 'Records Clean-up',
      objective: 'Bring the committee’s records up to date.',
      status: ProjectStatus.PLANNED,
      targetDate: dayAt(90, 0),
    },
    userId
  );
  for (const title of ['Collect the old records', 'Scan and file them']) {
    await createTask({ workspaceId, projectId: planned._id, title }, userId);
  }

  await createTask(
    {
      workspaceId,
      title: 'Update the contact list',
      dueDate: dayAt(5, 17),
      priority: TaskPriority.URGENT,
    },
    userId
  );
  await createTask(
    { workspaceId, title: 'Share the meeting calendar', priority: TaskPriority.LOW },
    userId
  );
};

const textFile = (lines: string[]) => Buffer.from(lines.join('\n'), 'utf8');

const addDocuments = async (committee: CommitteeDoc, userId: string) => {
  const workspaceId = committee.dmsWorkspaceId!;
  const upload = (fileName: string, body: Buffer, folderId?: string) =>
    uploadDocument(
      { workspaceId, folderId, fileName, body, mimeType: 'text/plain' },
      userId
    );

  await upload(
    'Welcome.txt',
    textFile([
      `Welcome to the ${committee.name} document library.`,
      '',
      'Keep the committee’s documents here, organized in folders.',
    ])
  );

  const policies = await createFolder({ workspaceId, name: 'Policies' }, userId);
  await upload(
    'Committee Charter.txt',
    textFile([
      `${committee.name} Committee Charter`,
      '',
      'Purpose: describe what the committee is for.',
      'Membership: describe who the committee members are.',
      'Meetings: describe how often the committee meets.',
    ]),
    policies._id
  );

  const notes = await createFolder({ workspaceId, name: 'Meeting Notes' }, userId);
  await upload(
    'Meeting Notes Template.txt',
    textFile([
      'Meeting:',
      'Date:',
      'Present:',
      '',
      'Notes:',
      '',
      'Action items:',
    ]),
    notes._id
  );
};

// The features that get sample data; the others get none.
const sampleDataAdders: Partial<
  Record<CommitteeFeatureKey, (committee: CommitteeDoc, userId: string) => Promise<void>>
> = {
  [CommitteeFeatureKeys.DISCUSSIONS]: addDiscussions,
  [CommitteeFeatureKeys.MEETINGS]: addMeetings,
  [CommitteeFeatureKeys.POLLS]: addPolls,
  [CommitteeFeatureKeys.PROJECTS]: addProjects,
  [CommitteeFeatureKeys.DOCUMENTS]: addDocuments,
};

/** Adds sample data for every feature enabled on the committee. */
export async function addCommitteeSampleData(committeeId: string, userId: string) {
  const committee = (await Committees.findOneAsync(committeeId)) as
    | CommitteeDoc
    | undefined;
  if (!committee) return;
  for (const featureKey of committee.features ?? []) {
    await sampleDataAdders[featureKey as CommitteeFeatureKey]?.(committee, userId);
  }
}
