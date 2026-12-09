import { GraphQLError } from 'graphql';

export type MehfilCoordinationErrorCode =
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'BAD_USER_INPUT'
  | 'FORBIDDEN';

/**
 * Errors thrown by the mehfil coordination module. They are GraphQLErrors so
 * an API layer can pass them straight through; `extensions.code` says what
 * went wrong.
 */
export const mehfilCoordinationError = (
  code: MehfilCoordinationErrorCode,
  message: string,
  details: Record<string, unknown> = {}
) => new GraphQLError(message, { extensions: { code, ...details } });
