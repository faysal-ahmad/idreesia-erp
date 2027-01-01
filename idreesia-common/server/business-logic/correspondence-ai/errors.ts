import { GraphQLError } from 'graphql';

export type AiErrorCode =
  | 'NOT_FOUND'
  | 'BAD_USER_INPUT'
  | 'FORBIDDEN'
  | 'BUDGET_EXCEEDED'
  | 'NOT_CONFIGURED'
  | 'TOO_MANY_REQUESTS'
  | 'AI_FAILED';

/**
 * Errors thrown by the Correspondence AI module. They are GraphQLErrors so an API layer
 * can pass them straight through; `extensions.code` says what went wrong.
 * Errors from a query the model wrote go back to the model as text, so their
 * messages say how to fix the query.
 */
export const aiError = (message: string, code: AiErrorCode) =>
  new GraphQLError(message, { extensions: { code } });

export const aiErrorCode = (error: unknown): string | undefined =>
  error instanceof GraphQLError ? (error.extensions?.code as string | undefined) : undefined;
