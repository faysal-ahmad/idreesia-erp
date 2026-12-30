import { CommitteeMemberRoles } from 'meteor/idreesia-common/constants/organization';

// Observers (direct or inherited) and guests don't take part in the
// committee's discussion. Observers only read it, and guests only see the
// projects and meetings they have been added to.
const NOT_IN_DISCUSSION: string[] = [
  CommitteeMemberRoles.GUEST,
  CommitteeMemberRoles.OBSERVER,
  CommitteeMemberRoles.INHERITED_OBSERVER,
];

/** Whether a member with this role takes part in the discussion. */
export const hasDiscussionRole = (role?: string | null) =>
  !NOT_IN_DISCUSSION.includes(role ?? CommitteeMemberRoles.MEMBER);

/** Whether a member with this role may read the discussion. */
export const canReadDiscussion = (role?: string | null) =>
  role !== CommitteeMemberRoles.GUEST;
