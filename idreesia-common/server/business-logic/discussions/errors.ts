import { GraphQLError } from 'graphql';

export type DiscussionsErrorCode =
  | 'NOT_FOUND'
  | 'BAD_USER_INPUT'
  | 'FORBIDDEN'
  | 'PAYLOAD_TOO_LARGE';

/**
 * Errors thrown by the discussions module. They are GraphQLErrors so an API
 * layer can pass them straight through; `extensions.code` says what went
 * wrong.
 */
export const discussionsError = (code: DiscussionsErrorCode, message: string) =>
  new GraphQLError(message, { extensions: { code } });
