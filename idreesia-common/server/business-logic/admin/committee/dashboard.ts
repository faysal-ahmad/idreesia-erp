import {
  MeetingActionItemStatus,
  MeetingRsvpStatus,
  MeetingStatus,
} from 'meteor/idreesia-common/constants/meetings';
import {
  CommitteeFeatureKeys,
  CommitteeMemberRoles,
  type CommitteeFeatureKey,
  type CommitteeMemberRole,
} from 'meteor/idreesia-common/constants/organization';
import { PollStatus } from 'meteor/idreesia-common/constants/polls';
import { listParticipantMeetings } from 'meteor/idreesia-common/server/business-logic/meetings';
import { listVoterPolls } from 'meteor/idreesia-common/server/business-logic/polls';
import { listTasks } from 'meteor/idreesia-common/server/business-logic/projects';

import {
  areCommitteeMembers,
  listCommitteeActionItems,
  listCommitteeMeetings,
  type ViewContext,
} from './meetings-view';
import { getCommitteeMemberCounts } from './members';
import { listCommitteePolls } from './polls-view';
import { listCommitteeProjects, listCommitteeTasks } from './projects-view';
import type { CommitteeDoc } from './types';

/*
 * The figures at the top of a committee's dashboard in Workspaces. The lists
 * below them are the features' own lists. The caller checks that the user is
 * on the committee; which features they get figures for is decided here, from
 * their role.
 */

/** What a guest can open; everyone else on a committee can open everything. */
const GUEST_FEATURES: CommitteeFeatureKey[] = [
  CommitteeFeatureKeys.MEMBERS,
  CommitteeFeatureKeys.MEETINGS,
  CommitteeFeatureKeys.PROJECTS,
];

export interface DashboardContext extends ViewContext {
  role: CommitteeMemberRole;
}

// Only the totals are used. The list functions are called, rather than
// counting here, so a figure always matches the list it links to.
const COUNT_ONLY = { pageIndex: 0, pageSize: 1 };

type Page = { totalResults: number };
const totalOf = async (page: Promise<Page>) => (await page).totalResults;

async function getMeetingFigures(
  workspaceId: string,
  context: DashboardContext,
  guestId?: string
) {
  const { personId, userId, role } = context;
  // Observers are not asked for a response.
  const canRespond = !!personId && role !== CommitteeMemberRoles.OBSERVER;
  const [upcomingMeetingCount, pendingInvitationCount, openActionItemCount] =
    await Promise.all([
      totalOf(
        listCommitteeMeetings(workspaceId, context, {
          view: 'upcoming',
          participantId: guestId,
          ...COUNT_ONLY,
        })
      ),
      canRespond
        ? totalOf(
            listParticipantMeetings(personId, userId, {
              workspaceIds: [workspaceId],
              rsvpStatus: MeetingRsvpStatus.PENDING,
              status: MeetingStatus.SCHEDULED,
              from: new Date(),
              limit: 1,
            })
          )
        : 0,
      totalOf(
        listCommitteeActionItems(workspaceId, context, {
          status: [
            MeetingActionItemStatus.OPEN,
            MeetingActionItemStatus.IN_PROGRESS,
          ],
          participantId: guestId,
          ...COUNT_ONLY,
        })
      ),
    ]);
  return { upcomingMeetingCount, pendingInvitationCount, openActionItemCount };
}

async function getProjectFigures(
  workspaceId: string,
  context: DashboardContext,
  guestId?: string
) {
  const { personId, userId } = context;
  const participantId = guestId;
  const [activeProjectCount, openTaskCount, overdueTaskCount, myOverdueTaskCount] =
    await Promise.all([
      totalOf(
        listCommitteeProjects(workspaceId, context, {
          view: 'active',
          participantId,
          ...COUNT_ONLY,
        })
      ),
      totalOf(
        listCommitteeTasks(workspaceId, context, {
          view: 'open',
          participantId,
          ...COUNT_ONLY,
        })
      ),
      totalOf(
        listCommitteeTasks(workspaceId, context, {
          view: 'overdue',
          participantId,
          ...COUNT_ONLY,
        })
      ),
      personId
        ? totalOf(
            listTasks(workspaceId, userId, {
              overdue: true,
              assigneeId: personId,
              limit: 1,
            })
          )
        : 0,
    ]);
  return {
    activeProjectCount,
    openTaskCount,
    overdueTaskCount,
    myOverdueTaskCount,
  };
}

async function getPollFigures(
  workspaceId: string,
  committee: CommitteeDoc,
  context: DashboardContext
) {
  const { personId, userId, role } = context;
  // Observers do not vote, and a super-admin only does as a member.
  const canVote =
    !!personId &&
    role !== CommitteeMemberRoles.OBSERVER &&
    areCommitteeMembers(committee, [personId]);
  const [openPollCount, pendingVoteCount] = await Promise.all([
    totalOf(
      listCommitteePolls(workspaceId, context, { view: 'open', ...COUNT_ONLY })
    ),
    canVote
      ? totalOf(
          listVoterPolls(personId, userId, {
            workspaceIds: [workspaceId],
            status: PollStatus.OPEN,
            voted: false,
            limit: 1,
          })
        )
      : 0,
  ]);
  return { openPollCount, pendingVoteCount };
}

/**
 * The features the user can open on the committee, and the figures for them.
 * Figures of a feature that is off, or that their role cannot open, are left
 * out. A guest's only count the meetings and projects they are in.
 */
export async function getCommitteeDashboard(
  committee: CommitteeDoc,
  context: DashboardContext
) {
  const isGuest = context.role === CommitteeMemberRoles.GUEST;
  const guestId = isGuest ? context.personId ?? '-' : undefined;
  const features = (committee.features ?? []).filter(
    feature =>
      !isGuest || GUEST_FEATURES.includes(feature as CommitteeFeatureKey)
  );
  const has = (feature: CommitteeFeatureKey) => features.includes(feature);
  const { meetingsWorkspaceId, projectsWorkspaceId, pollsWorkspaceId } =
    committee;

  const [meetings, projects, polls] = await Promise.all([
    has(CommitteeFeatureKeys.MEETINGS) && meetingsWorkspaceId
      ? getMeetingFigures(meetingsWorkspaceId, context, guestId)
      : null,
    has(CommitteeFeatureKeys.PROJECTS) && projectsWorkspaceId
      ? getProjectFigures(projectsWorkspaceId, context, guestId)
      : null,
    has(CommitteeFeatureKeys.POLLS) && pollsWorkspaceId
      ? getPollFigures(pollsWorkspaceId, committee, context)
      : null,
  ]);

  return {
    features,
    ...(has(CommitteeFeatureKeys.MEMBERS)
      ? { memberCount: getCommitteeMemberCounts(committee).memberCount }
      : {}),
    ...meetings,
    ...projects,
    ...polls,
  };
}
