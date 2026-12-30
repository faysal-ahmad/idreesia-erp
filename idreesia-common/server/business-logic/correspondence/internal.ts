import { GraphQLError } from 'graphql';

import { createAuditLog } from 'meteor/idreesia-common/server/business-logic/common/audit-logs';
import { escapeRegExp } from 'meteor/idreesia-common/utilities/lodash';

export interface ActingUser {
  _id: string;
}

export type CorrespondenceErrorCode =
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'BAD_USER_INPUT'
  | 'FORBIDDEN'
  | 'UNAVAILABLE';

export const correspondenceError = (
  code: CorrespondenceErrorCode,
  message: string,
  details: Record<string, unknown> = {}
) => new GraphQLError(message, { extensions: { code, ...details } });

export const cleanText = (value?: string | null): string | undefined =>
  value?.trim() || undefined;

/** A required single-line text: trimmed, whitespace collapsed, bounded. */
export function requireText(
  value: string | null | undefined,
  what: string,
  maxLength = 255
): string {
  const text = (value ?? '').trim().replace(/\s+/g, ' ');
  if (!text) throw correspondenceError('BAD_USER_INPUT', `${what} is required.`);
  if (text.length > maxLength) {
    throw correspondenceError('BAD_USER_INPUT', `${what} is too long.`);
  }
  return text;
}

/** An optional multi-line text: trimmed at the ends only, bounded. */
export function boundedText(
  value: string | null | undefined,
  what: string,
  maxLength: number
): string | undefined {
  const text = cleanText(value);
  if (text && text.length > maxLength) {
    throw correspondenceError(
      'BAD_USER_INPUT',
      `${what} is too long (at most ${maxLength} characters).`
    );
  }
  return text;
}

/** Milliseconds since the epoch (as a digit string or number) or an ISO string. */
export function parseDate(value: string | number | Date | null | undefined): Date | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  const date =
    typeof value === 'string' && /^\d+$/.test(value.trim())
      ? new Date(Number(value))
      : new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw correspondenceError('BAD_USER_INPUT', 'That date is not valid.');
  }
  return date;
}

const toInt = (value: string | null | undefined, fallback: number) => {
  const number = parseInt(value ?? '', 10);
  return Number.isNaN(number) ? fallback : number;
};

export interface PageInput {
  pageIndex?: string | null;
  pageSize?: string | null;
}

/** Which records a page of a list has: at most 100, and 20 unless given. */
export const toPage = ({ pageIndex, pageSize }: PageInput) => {
  const limit = Math.min(Math.max(toInt(pageSize, 20), 1), 100);
  return { skip: Math.max(toInt(pageIndex, 0), 0) * limit, limit };
};

export const isDuplicateKey = (error: unknown) =>
  (error as { code?: number }).code === 11000 ||
  (error instanceof Error && error.message.includes('E11000'));

interface NamedCollection {
  findOneAsync(selector: object): Promise<{ name: string } | undefined>;
}

export async function assertUniqueName(
  collection: NamedCollection,
  name: string,
  what: string,
  exceptId?: string
) {
  const existing = await collection.findOneAsync({
    name: { $regex: `^${escapeRegExp(name)}$`, $options: 'i' },
    ...(exceptId ? { _id: { $ne: exceptId } } : {}),
  });
  if (existing) {
    throw correspondenceError('CONFLICT', `There is already ${what} called ${existing.name}.`);
  }
}

/** For the setup records. Conversations are recorded on their timeline instead. */
export const auditSetup = (
  entityType: string,
  entityId: string,
  operationType: string,
  user: ActingUser,
  auditValues: Record<string, unknown>,
  existing: Record<string, unknown> | null = null
) =>
  createAuditLog(
    {
      entityId,
      entityType,
      operationType,
      operationBy: user._id,
      operationTime: new Date(),
      auditValues,
    },
    existing
  );
