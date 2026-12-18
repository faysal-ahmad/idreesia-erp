import gql from 'graphql-tag';

// A committee's dashboard in the Workspaces module: the figures at the top
// of the page. The lists on the page are the features' own queries.
export default gql`
  type WorkspaceDashboardType {
    # Keys of the features that are on and that the user's role can open.
    features: [String]
    # A count is null when its feature is not in 'features'. A guest's only
    # cover the meetings and projects they are in.
    memberCount: Int
    upcomingMeetingCount: Int
    # Upcoming meetings the logged-in user has not responded to.
    pendingInvitationCount: Int
    openActionItemCount: Int
    activeProjectCount: Int
    openTaskCount: Int
    overdueTaskCount: Int
    # The logged-in user's own overdue tasks.
    myOverdueTaskCount: Int
    openPollCount: Int
    # Open polls the logged-in user can still vote in.
    pendingVoteCount: Int
  }

  extend type Query {
    workspaceDashboard(committeeId: String!): WorkspaceDashboardType
      @checkCommitteeAccess(roles: [COORDINATOR, MEMBER, OBSERVER, GUEST])
  }
`;
