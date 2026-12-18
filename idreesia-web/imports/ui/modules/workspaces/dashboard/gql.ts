import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';

import type {
  WorkspaceDashboardActionItemsQuery,
  WorkspaceDashboardActionItemsQueryVariables,
  WorkspaceDashboardAlertsQuery,
  WorkspaceDashboardAlertsQueryVariables,
  WorkspaceDashboardMeetingsQuery,
  WorkspaceDashboardMeetingsQueryVariables,
  WorkspaceDashboardNightStaysQuery,
  WorkspaceDashboardNightStaysQueryVariables,
  WorkspaceDashboardPollsQuery,
  WorkspaceDashboardPollsQueryVariables,
  WorkspaceDashboardProjectsQuery,
  WorkspaceDashboardProjectsQueryVariables,
  WorkspaceDashboardQuery,
  WorkspaceDashboardQueryVariables,
  WorkspaceDashboardUpdatesQuery,
  WorkspaceDashboardUpdatesQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const WORKSPACE_DASHBOARD: TypedDocumentNode<
  WorkspaceDashboardQuery,
  WorkspaceDashboardQueryVariables
> = gql`
  query workspaceDashboard($committeeId: String!) {
    workspaceDashboard(committeeId: $committeeId) {
      features
      memberCount
      upcomingMeetingCount
      pendingInvitationCount
      openActionItemCount
      activeProjectCount
      openTaskCount
      overdueTaskCount
      myOverdueTaskCount
      openPollCount
      pendingVoteCount
    }
  }
`;

// The first few of each feature's own list, with only what the panels show.

export const WORKSPACE_DASHBOARD_MEETINGS: TypedDocumentNode<
  WorkspaceDashboardMeetingsQuery,
  WorkspaceDashboardMeetingsQueryVariables
> = gql`
  query workspaceDashboardMeetings($committeeId: String!, $pageSize: Int) {
    workspaceMeetings(
      committeeId: $committeeId
      view: "upcoming"
      pageSize: $pageSize
    ) {
      data {
        _id
        title
        location
        videoCall
        startsAt
        endsAt
        myRsvpStatus
      }
    }
  }
`;

export const WORKSPACE_DASHBOARD_ACTION_ITEMS: TypedDocumentNode<
  WorkspaceDashboardActionItemsQuery,
  WorkspaceDashboardActionItemsQueryVariables
> = gql`
  query workspaceDashboardActionItems($committeeId: String!, $pageSize: Int) {
    workspaceMeetingActionItems(
      committeeId: $committeeId
      assigneeId: "me"
      status: ["open", "in-progress"]
      pageSize: $pageSize
    ) {
      data {
        _id
        title
        meetingId
        meetingTitle
        dueDate
        status
      }
    }
  }
`;

export const WORKSPACE_DASHBOARD_PROJECTS: TypedDocumentNode<
  WorkspaceDashboardProjectsQuery,
  WorkspaceDashboardProjectsQueryVariables
> = gql`
  query workspaceDashboardProjects($committeeId: String!, $pageSize: Int) {
    workspaceProjects(
      committeeId: $committeeId
      view: "active"
      pageSize: $pageSize
    ) {
      data {
        _id
        title
        status
        progress
        targetDate
        isOverdue
        taskCount
        doneCount
      }
    }
    workspaceTasks(
      committeeId: $committeeId
      view: "open"
      pageSize: $pageSize
    ) {
      data {
        _id
        title
        projectId
        projectTitle
        assigneeName
        dueDate
        isOverdue
        status
      }
    }
  }
`;

export const WORKSPACE_DASHBOARD_POLLS: TypedDocumentNode<
  WorkspaceDashboardPollsQuery,
  WorkspaceDashboardPollsQueryVariables
> = gql`
  query workspaceDashboardPolls($committeeId: String!, $pageSize: Int) {
    workspacePolls(committeeId: $committeeId, view: "open", pageSize: $pageSize) {
      data {
        _id
        title
        closesAt
        voteCount
        isEligible
        hasVoted
      }
    }
  }
`;

export const WORKSPACE_DASHBOARD_UPDATES: TypedDocumentNode<
  WorkspaceDashboardUpdatesQuery,
  WorkspaceDashboardUpdatesQueryVariables
> = gql`
  query workspaceDashboardUpdates($committeeId: String!, $limit: Int) {
    myNotifications(committeeId: $committeeId, limit: $limit) {
      _id
      module
      entityType
      entityId
      eventType
      eventDetails
      updatedAt
      data
    }
  }
`;

// Only the totals are shown.
export const WORKSPACE_DASHBOARD_ALERTS: TypedDocumentNode<
  WorkspaceDashboardAlertsQuery,
  WorkspaceDashboardAlertsQueryVariables
> = gql`
  query workspaceDashboardAlerts($committeeId: String!, $date: String!) {
    workspaceMonitoringAlerts(
      committeeId: $committeeId
      date: $date
      pageIndex: "0"
      pageSize: "1"
    ) {
      totalResults
    }
  }
`;

export const WORKSPACE_DASHBOARD_NIGHT_STAYS: TypedDocumentNode<
  WorkspaceDashboardNightStaysQuery,
  WorkspaceDashboardNightStaysQueryVariables
> = gql`
  query workspaceDashboardNightStays($committeeId: String!, $stayDate: String!) {
    workspaceNightStays(
      committeeId: $committeeId
      stayDate: $stayDate
      pageIndex: "0"
      pageSize: "1"
    ) {
      totalResults
    }
  }
`;
