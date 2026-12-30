import {
  DiscussionMessages,
  DiscussionsWorkspaces,
  type DiscussionMessageDocument,
  type DiscussionsWorkspaceDocument,
} from 'meteor/idreesia-common/server/collections/discussions';

import { discussionsError } from './errors';

/** The acting ERP user. */
export interface DiscussionActor {
  _id: string;
}

/**
 * Someone who takes part in a discussion. The module keeps no membership, so
 * callers pass these where people can be mentioned.
 */
export interface DiscussionParticipant {
  userId: string;
  /** What is typed after @ to mention them; without one they can't be. */
  username: string | null;
}

export const requireWorkspace = async (
  workspaceId: string,
  { includeDeleted = false }: { includeDeleted?: boolean } = {}
): Promise<DiscussionsWorkspaceDocument> => {
  const workspace = await DiscussionsWorkspaces.findOneAsync(workspaceId);
  if (!workspace || (!includeDeleted && workspace.deletedAt)) {
    throw discussionsError('NOT_FOUND', 'Discussions workspace not found.');
  }
  return workspace;
};

/** Messages of a workspace that have not been deleted. */
export const liveMessages = (workspaceId: string) => ({
  workspaceId,
  deletedAt: { $exists: false },
});

/** A message someone wrote in this workspace: not a notice, not deleted. */
export const requireMessage = async (
  workspaceId: string,
  messageId: string
): Promise<DiscussionMessageDocument> => {
  const message = await DiscussionMessages.findOneAsync({
    ...liveMessages(workspaceId),
    _id: messageId,
    systemEvent: { $exists: false },
  });
  if (!message) throw discussionsError('NOT_FOUND', 'Message not found.');
  return message;
};

/** An ISO time from the client. */
export const parseTime = (value: string, what: string): Date => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw discussionsError('BAD_USER_INPUT', `${what} is not a valid time.`);
  }
  return date;
};

export const escapeRegExp = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
