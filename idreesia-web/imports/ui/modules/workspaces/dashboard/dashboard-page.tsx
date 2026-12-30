import React from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CheckCircleOutlined,
  SyncOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { Button, Card, Empty, Progress, Spin, Statistic, Tag } from 'antd';

import { DISCUSSIONS_MODULE } from 'meteor/idreesia-common/constants/discussions';
import { DMS_MODULE } from 'meteor/idreesia-common/constants/dms';
import { MEETINGS_MODULE } from 'meteor/idreesia-common/constants/meetings';
import { CommitteeFeatureKeys } from 'meteor/idreesia-common/constants/organization';
import { POLLS_MODULE } from 'meteor/idreesia-common/constants/polls';
import { PROJECTS_MODULE } from 'meteor/idreesia-common/constants/projects';
import type { WorkspaceDashboardUpdatesQuery } from 'meteor/idreesia-common/types/client-operations';
import { message } from '/imports/ui/antd-feedback';
import {
  ActionItemStatusTag,
  formatMeetingTime,
  RsvpTag,
} from '/imports/ui/modules/common/meetings/format';
import type {
  ActionItemStatus,
  RsvpStatus,
} from '/imports/ui/modules/common/meetings';
import {
  formatPollTime,
  formatRelative,
} from '/imports/ui/modules/common/polls/format';
import {
  DueDate,
  formatDate,
  ProjectStatusTag,
  TaskStatusTag,
} from '/imports/ui/modules/common/projects/format';
import type {
  ProjectStatus,
  TaskStatus,
} from '/imports/ui/modules/common/projects';

import { default as paths } from '../submodule-paths';
import DashboardPanel, { PanelRow } from './dashboard-panel';
import { useWorkspaceDashboard } from './use-workspace-dashboard';

type Update = NonNullable<
  NonNullable<WorkspaceDashboardUpdatesQuery['myNotifications']>[number]
>;

interface Tile {
  label: string;
  value: number | null | undefined;
  detail?: string;
  to: string;
  loading?: boolean;
}

interface AttentionItem {
  key: string;
  text: string;
  to: string;
}

const notNull = <T,>(value: T | null | undefined): value is T => value != null;

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

const isoToMs = (value: string | null | undefined) =>
  value ? String(new Date(value).getTime()) : null;

const projectIdOf = (update: Update): string | null => {
  if (update.entityType === 'project') return update.entityId ?? null;
  try {
    return JSON.parse(update.data ?? '{}').projectId ?? null;
  } catch {
    return null;
  }
};

const StatTile = ({ tile }: { tile: Tile }) => (
  <Link to={tile.to}>
    <Card size="small" hoverable className="workspace-dashboard-tile">
      <Statistic
        title={tile.label}
        value={tile.value ?? '-'}
        loading={tile.loading}
      />
      {tile.detail ? (
        <div className="workspace-dashboard-tile-detail">{tile.detail}</div>
      ) : null}
    </Card>
  </Link>
);

/**
 * Workspaces → committee → Dashboard: what is going on in the committee, from
 * the features that are on for it, and what is waiting for the user.
 */
const DashboardPage = () => {
  const { locationId, committeeId } = useParams<{
    locationId: string;
    committeeId: string;
  }>();
  const {
    figures,
    loading,
    error,
    has,
    meetings,
    actionItems,
    projects,
    polls,
    updates,
    alerts,
    nightStays,
    refresh,
  } = useWorkspaceDashboard(committeeId);

  const membersPath = paths.committeeMembersPath(locationId, committeeId);
  const discussionsPath = paths.committeeDiscussionsPath(locationId, committeeId);
  const documentsPath = paths.committeeDocumentsPath(locationId, committeeId);
  const meetingsPath = paths.committeeMeetingsPath(locationId, committeeId);
  const pollsPath = paths.committeePollsPath(locationId, committeeId);
  const projectsPath = paths.committeeProjectsPath(locationId, committeeId);
  const tasksPath = `${projectsPath}?section=tasks`;
  const meetingPath = (id?: string | null) =>
    paths.committeeMeetingPath(locationId, committeeId, id ?? '');
  const projectPath = (id: string) =>
    paths.committeeProjectPath(locationId, committeeId, id);
  const pollPath = (id?: string | null) =>
    paths.committeePollPath(locationId, committeeId, id ?? '');

  // Where an update is followed up. Something deleted has no page any more.
  const updatePath = (update: Update): string | undefined => {
    if (update.eventType?.endsWith('-deleted')) return undefined;
    switch (update.module) {
      case MEETINGS_MODULE:
        return meetingPath(update.entityId);
      case POLLS_MODULE:
        return pollPath(update.entityId);
      case PROJECTS_MODULE: {
        const projectId = projectIdOf(update);
        return projectId ? projectPath(projectId) : tasksPath;
      }
      case DISCUSSIONS_MODULE:
        return discussionsPath;
      case DMS_MODULE:
        return documentsPath;
      default:
        return membersPath;
    }
  };

  if (!figures) {
    return (
      <div className="workspace-dashboard-status">
        {loading ? (
          <Spin size="large" />
        ) : (
          <Empty
            description={error?.message ?? 'The dashboard could not be loaded.'}
          />
        )}
      </div>
    );
  }

  if (!figures.features?.length) {
    return (
      <div className="workspace-dashboard-status">
        <Empty description="This committee has no features you can open." />
      </div>
    );
  }

  const showMeetings = has(CommitteeFeatureKeys.MEETINGS);
  const showProjects = has(CommitteeFeatureKeys.PROJECTS);
  const showPolls = has(CommitteeFeatureKeys.POLLS);

  const pendingInvitations = figures.pendingInvitationCount ?? 0;
  const pendingVotes = figures.pendingVoteCount ?? 0;
  const myOverdueTasks = figures.myOverdueTaskCount ?? 0;
  const attention: AttentionItem[] = [
    ...(pendingInvitations
      ? [
          {
            key: 'invitations',
            text: `${plural(pendingInvitations, 'meeting is', 'meetings are')} waiting for your response.`,
            to: meetingsPath,
          },
        ]
      : []),
    ...(pendingVotes
      ? [
          {
            key: 'votes',
            text: `${plural(pendingVotes, 'poll is', 'polls are')} waiting for your vote.`,
            to: pollsPath,
          },
        ]
      : []),
    ...(myOverdueTasks
      ? [
          {
            key: 'tasks',
            text: `${plural(myOverdueTasks, 'task', 'tasks')} assigned to you ${myOverdueTasks === 1 ? 'is' : 'are'} overdue.`,
            to: `${tasksPath}&view=mine`,
          },
        ]
      : []),
  ];

  const tiles: Tile[] = [
    ...(showMeetings
      ? [
          {
            label: 'Upcoming meetings',
            value: figures.upcomingMeetingCount,
            detail: plural(
              figures.openActionItemCount ?? 0,
              'open action item',
              'open action items'
            ),
            to: meetingsPath,
          },
        ]
      : []),
    ...(showProjects
      ? [
          {
            label: 'Active projects',
            value: figures.activeProjectCount,
            to: projectsPath,
          },
          {
            label: 'Open tasks',
            value: figures.openTaskCount,
            to: tasksPath,
          },
          {
            label: 'Overdue tasks',
            value: figures.overdueTaskCount,
            to: `${tasksPath}&view=overdue`,
          },
        ]
      : []),
    ...(showPolls
      ? [{ label: 'Open polls', value: figures.openPollCount, to: pollsPath }]
      : []),
    ...(has(CommitteeFeatureKeys.MONITORING_ALERTS)
      ? [
          {
            label: 'Alerts today',
            value: alerts.data?.workspaceMonitoringAlerts?.totalResults,
            loading: alerts.loading && !alerts.data,
            to: paths.committeeMonitoringAlertsPath(locationId, committeeId),
          },
        ]
      : []),
    ...(has(CommitteeFeatureKeys.NIGHT_STAY_REPORT)
      ? [
          {
            label: 'Staying tonight',
            value: nightStays.data?.workspaceNightStays?.totalResults,
            loading: nightStays.loading && !nightStays.data,
            to: paths.committeeNightStayReportPath(locationId, committeeId),
          },
        ]
      : []),
    ...(has(CommitteeFeatureKeys.MEMBERS)
      ? [{ label: 'Members', value: figures.memberCount, to: membersPath }]
      : []),
  ];

  const handleRefresh = () =>
    refresh()
      .then(() => message.success('Data Reloaded', 2))
      .catch((failure: Error) => message.error(failure.message, 5));

  return (
    <div className="workspace-dashboard">
      <div className="workspace-dashboard-toolbar">
        <h3 className="workspace-dashboard-heading">Needs your attention</h3>
        <Button
          icon={<SyncOutlined />}
          onClick={handleRefresh}
          title="Reload Data"
        />
      </div>
      <div className="workspace-dashboard-content">
        <section className="workspace-dashboard-section">
          {attention.length ? (
            <ul className="workspace-dashboard-attention">
              {attention.map(item => (
                <li key={item.key}>
                  <WarningOutlined
                    className="workspace-dashboard-attention-icon"
                    aria-label="Needs attention"
                  />
                  <span>{item.text}</span>
                  <Link to={item.to}>View</Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="workspace-dashboard-all-clear">
              <CheckCircleOutlined
                className="workspace-dashboard-ok-icon"
                aria-label="All clear"
              />
              Nothing is waiting for you.
            </div>
          )}
        </section>

        {tiles.length ? (
          <section className="workspace-dashboard-section">
            <h3 className="workspace-dashboard-heading">Overview</h3>
            <div className="workspace-dashboard-tiles">
              {tiles.map(tile => (
                <StatTile key={tile.label} tile={tile} />
              ))}
            </div>
          </section>
        ) : null}

        <section className="workspace-dashboard-section workspace-dashboard-grid">
          <DashboardPanel
            title="Recent updates"
            query={updates}
            rows={(updates.data?.myNotifications ?? []).filter(notNull)}
            emptyText="No recent updates for you"
            renderRow={update => (
              <PanelRow
                title={update.eventDetails}
                to={updatePath(update)}
                detail={formatRelative(isoToMs(update.updatedAt))}
              />
            )}
          />

          {showMeetings ? (
            <>
              <DashboardPanel
                title="Upcoming meetings"
                viewAll={meetingsPath}
                query={meetings}
                rows={(meetings.data?.workspaceMeetings?.data ?? []).filter(
                  notNull
                )}
                emptyText="No upcoming meetings"
                renderRow={meeting => (
                  <PanelRow
                    title={meeting.title}
                    to={meetingPath(meeting._id)}
                    detail={[
                      formatMeetingTime(
                        meeting.startsAt ?? '0',
                        meeting.endsAt ?? '0'
                      ),
                      meeting.videoCall ? 'Video call' : meeting.location,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                    extra={
                      meeting.myRsvpStatus ? (
                        <RsvpTag status={meeting.myRsvpStatus as RsvpStatus} />
                      ) : null
                    }
                  />
                )}
              />
              <DashboardPanel
                title="My action items"
                query={actionItems}
                rows={(
                  actionItems.data?.workspaceMeetingActionItems?.data ?? []
                ).filter(notNull)}
                emptyText="No open action items assigned to you"
                renderRow={item => (
                  <PanelRow
                    title={item.title}
                    to={`${meetingPath(item.meetingId)}?tab=action-items`}
                    detail={[
                      item.meetingTitle,
                      item.dueDate ? `Due ${formatDate(item.dueDate)}` : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                    extra={
                      <ActionItemStatusTag
                        status={item.status as ActionItemStatus}
                      />
                    }
                  />
                )}
              />
            </>
          ) : null}

          {showProjects ? (
            <>
              <DashboardPanel
                title="Open tasks"
                viewAll={tasksPath}
                query={projects}
                rows={(projects.data?.workspaceTasks?.data ?? []).filter(
                  notNull
                )}
                emptyText="No open tasks"
                renderRow={task => (
                  <PanelRow
                    title={task.title}
                    to={task.projectId ? projectPath(task.projectId) : tasksPath}
                    detail={
                      <>
                        {[task.projectTitle, task.assigneeName ?? 'Unassigned']
                          .filter(Boolean)
                          .join(' · ')}
                        {' · '}
                        <DueDate
                          value={task.dueDate ?? null}
                          overdue={!!task.isOverdue}
                        />
                      </>
                    }
                    extra={<TaskStatusTag status={task.status as TaskStatus} />}
                  />
                )}
              />
              <DashboardPanel
                title="Active projects"
                viewAll={projectsPath}
                query={projects}
                rows={(projects.data?.workspaceProjects?.data ?? []).filter(
                  notNull
                )}
                emptyText="No active projects"
                renderRow={project => (
                  <PanelRow
                    title={project.title}
                    to={projectPath(project._id ?? '')}
                    detail={
                      <>
                        {`${project.doneCount ?? 0} of ${plural(project.taskCount ?? 0, 'task', 'tasks')} done`}
                        {project.targetDate ? (
                          <>
                            {' · Target '}
                            <DueDate
                              value={project.targetDate}
                              overdue={!!project.isOverdue}
                            />
                          </>
                        ) : null}
                        <Progress
                          percent={project.progress ?? 0}
                          size="small"
                          status="normal"
                        />
                      </>
                    }
                    extra={
                      <ProjectStatusTag
                        status={project.status as ProjectStatus}
                      />
                    }
                  />
                )}
              />
            </>
          ) : null}

          {showPolls ? (
            <DashboardPanel
              title="Open polls"
              viewAll={pollsPath}
              query={polls}
              rows={(polls.data?.workspacePolls?.data ?? []).filter(notNull)}
              emptyText="No open polls"
              renderRow={poll => (
                <PanelRow
                  title={poll.title}
                  to={pollPath(poll._id)}
                  detail={`Closes ${formatPollTime(poll.closesAt)} · ${plural(poll.voteCount ?? 0, 'vote', 'votes')}`}
                  extra={poll.hasVoted ? <Tag color="green">Voted</Tag> : null}
                />
              )}
            />
          ) : null}
        </section>
      </div>
    </div>
  );
};

export default DashboardPage;
