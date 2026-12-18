import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  createActionItem,
  createMeeting,
  createMeetingsWorkspace,
  respondToInvitation,
} from 'meteor/idreesia-common/server/business-logic/meetings';
import {
  castVote,
  createPoll,
  createPollsWorkspace,
  openPoll,
} from 'meteor/idreesia-common/server/business-logic/polls';
import {
  createProject,
  createProjectsWorkspace,
  createTask,
} from 'meteor/idreesia-common/server/business-logic/projects';

import { getCommitteeDashboard, type DashboardContext } from './dashboard';
import type { CommitteeDoc } from './types';

// Needs native image packages, and only handles features with no figures here.
vi.mock('meteor/idreesia-common/server/business-logic/security/security-server', () => ({}));

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const inDays = (days: number) => new Date(Date.now() + days * DAY);

const coordinator: DashboardContext = { userId: 'u1', personId: 'p1', isCoordinator: true, role: 'coordinator' };
const member: DashboardContext = { userId: 'u2', personId: 'p2', isCoordinator: false, role: 'member' };
const guest: DashboardContext = { userId: 'u3', personId: 'p3', isCoordinator: false, role: 'guest' };
const observer: DashboardContext = { userId: 'u4', personId: 'p4', isCoordinator: false, role: 'observer' };
// Counts as a coordinator without being on the committee.
const superAdmin: DashboardContext = { userId: 'u5', personId: 'p5', isCoordinator: true, role: 'coordinator' };

describe('getCommitteeDashboard', () => {
  let committee: CommitteeDoc;

  beforeEach(async () => {
    committee = {
      _id: 'c1',
      name: 'Committee',
      features: ['members', 'discussions', 'meetings', 'polls', 'projects', 'monitoring-alerts'],
      members: [
        { karkunId: 'p1', role: 'coordinator' },
        { karkunId: 'p2' },
        { karkunId: 'p3', role: 'guest' },
        { karkunId: 'p4', role: 'observer' },
      ],
      meetingsWorkspaceId: (await createMeetingsWorkspace({ name: 'M' }, 'u1'))._id,
      pollsWorkspaceId: (await createPollsWorkspace({ name: 'P' }, 'u1'))._id,
      projectsWorkspaceId: (await createProjectsWorkspace({ name: 'T' }, 'u1'))._id,
    };
  });

  const meeting = (startsAt: Date, participantIds: string[]) =>
    createMeeting(
      {
        workspaceId: committee.meetingsWorkspaceId!,
        title: 'Board',
        startsAt,
        endsAt: new Date(startsAt.getTime() + HOUR),
        participants: participantIds.map(participantId => ({ participantId })),
      },
      'u1'
    );

  it('counts meetings, unanswered invitations and open action items', async () => {
    const answered = await meeting(inDays(1), ['p1', 'p2']);
    await respondToInvitation(answered._id, 'p2', { status: 'accepted' }, 'u2');
    await meeting(inDays(2), ['p1', 'p2', 'p3']);
    // Past: neither upcoming nor waiting for a response.
    await meeting(inDays(-2), ['p2']);
    await createActionItem({ meetingId: answered._id, title: 'Do it', assigneeId: 'p2' }, 'u1');

    expect(await getCommitteeDashboard(committee, member)).toMatchObject({
      upcomingMeetingCount: 2,
      pendingInvitationCount: 1,
      openActionItemCount: 1,
    });
    // A guest only counts the meetings they are invited to.
    expect(await getCommitteeDashboard(committee, guest)).toMatchObject({
      upcomingMeetingCount: 1,
      pendingInvitationCount: 1,
      openActionItemCount: 0,
    });
    expect(await getCommitteeDashboard(committee, observer)).toMatchObject({
      upcomingMeetingCount: 2,
      pendingInvitationCount: 0,
    });
  });

  it('counts projects and tasks, and the user\'s own overdue tasks', async () => {
    const workspaceId = committee.projectsWorkspaceId!;
    const project = await createProject({ workspaceId, title: 'Open day', participantIds: ['p3'] }, 'u1');
    await createTask({ workspaceId, projectId: project._id, title: 'In project', dueDate: inDays(3) }, 'u1');
    await createTask({ workspaceId, title: 'Late', assigneeId: 'p2', dueDate: inDays(-1) }, 'u1');
    await createTask({ workspaceId, title: 'Late too', assigneeId: 'p1', dueDate: inDays(-1) }, 'u1');

    expect(await getCommitteeDashboard(committee, member)).toMatchObject({
      activeProjectCount: 1,
      openTaskCount: 3,
      overdueTaskCount: 2,
      myOverdueTaskCount: 1,
    });
    expect(await getCommitteeDashboard(committee, guest)).toMatchObject({
      activeProjectCount: 1,
      openTaskCount: 1,
      overdueTaskCount: 0,
      myOverdueTaskCount: 0,
    });
  });

  it('counts open polls and the ones still waiting for a vote', async () => {
    const draft = () =>
      createPoll(
        {
          workspaceId: committee.pollsWorkspaceId!,
          title: 'Venue',
          closesAt: inDays(2),
          questions: [{ text: 'Where?', options: [{ text: 'Here' }, { text: 'There' }] }],
        },
        'u1'
      );
    const voted = await openPoll((await draft())._id, 'u1');
    await openPoll((await draft())._id, 'u1');
    await draft();
    const [question] = voted.questions;
    await castVote(
      voted._id,
      'p2',
      [{ questionId: question._id, optionIds: [question.options[0]._id] }],
      'u2'
    );

    expect(await getCommitteeDashboard(committee, member)).toMatchObject({ openPollCount: 2, pendingVoteCount: 1 });
    expect(await getCommitteeDashboard(committee, coordinator)).toMatchObject({ openPollCount: 2, pendingVoteCount: 2 });
    expect(await getCommitteeDashboard(committee, observer)).toMatchObject({ openPollCount: 2, pendingVoteCount: 0 });
    expect(await getCommitteeDashboard(committee, superAdmin)).toMatchObject({ openPollCount: 2, pendingVoteCount: 0 });
  });

  it('leaves out what a guest cannot open', async () => {
    const dashboard = await getCommitteeDashboard(committee, guest);
    expect(dashboard.features).toEqual(['members', 'meetings', 'projects']);
    expect(dashboard).not.toHaveProperty('openPollCount');
    expect(dashboard).toHaveProperty('memberCount', 2);
  });

  it('leaves out features that are off, even if their workspace still exists', async () => {
    expect(
      await getCommitteeDashboard({ ...committee, features: [] }, coordinator)
    ).toEqual({ features: [] });
  });
});
