import { GraphQLError } from 'graphql';

import { Permissions } from 'meteor/idreesia-common/constants';
import {
  SecurityFileOwnerType,
  type SecurityFileOwnerTypeValue,
} from 'meteor/idreesia-common/constants/security/incidents';
import { SecurityIncidents } from 'meteor/idreesia-common/server/collections/security';
import { hasOnePermission } from 'meteor/idreesia-common/server/graphql-api/security';

const P = Permissions;

/*
 * The permissions behind each kind of record a security file can belong to.
 * The file operations' directive allows the union of these; this table
 * narrows it to the record the file is on. Reporters add incident evidence;
 * only managers delete it.
 */
export const SECURITY_FILE_PERMISSIONS: Record<
  SecurityFileOwnerTypeValue,
  { view: string[]; add: string[]; delete: string[] }
> = {
  [SecurityFileOwnerType.INCIDENT]: {
    view: [P.SECURITY_REPORT_INCIDENTS, P.SECURITY_VIEW_INCIDENTS, P.SECURITY_MANAGE_INCIDENTS],
    add: [P.SECURITY_REPORT_INCIDENTS, P.SECURITY_MANAGE_INCIDENTS],
    delete: [P.SECURITY_MANAGE_INCIDENTS],
  },
  [SecurityFileOwnerType.RESTRICTION]: {
    view: [P.SECURITY_VIEW_RESTRICTIONS, P.SECURITY_MANAGE_RESTRICTIONS],
    add: [P.SECURITY_MANAGE_RESTRICTIONS],
    delete: [P.SECURITY_MANAGE_RESTRICTIONS],
  },
  [SecurityFileOwnerType.LOST_FOUND_ITEM]: {
    view: [P.SECURITY_MANAGE_LOST_FOUND],
    add: [P.SECURITY_MANAGE_LOST_FOUND],
    delete: [P.SECURITY_MANAGE_LOST_FOUND],
  },
  [SecurityFileOwnerType.INSPECTION]: {
    view: [P.SECURITY_VIEW_QMS, P.SECURITY_MANAGE_INSPECTIONS],
    add: [P.SECURITY_MANAGE_INSPECTIONS],
    delete: [P.SECURITY_MANAGE_INSPECTIONS],
  },
  [SecurityFileOwnerType.DRILL]: {
    view: [P.SECURITY_VIEW_QMS, P.SECURITY_MANAGE_INSPECTIONS],
    add: [P.SECURITY_MANAGE_INSPECTIONS],
    delete: [P.SECURITY_MANAGE_INSPECTIONS],
  },
};

export type SecurityFileAccessLevel = 'view' | 'add' | 'delete';

interface AccessUser {
  username?: string;
  locked?: boolean;
  isSuperAdmin?: boolean;
  permissions?: string[];
}

const forbidden = () =>
  new GraphQLError('You are not allowed to do this.', { extensions: { code: 'FORBIDDEN' } });

/** Throws unless the user may do this with files of that kind of record. */
export function assertCanAccessSecurityFiles(
  user: AccessUser | null | undefined,
  ownerType: string,
  level: SecurityFileAccessLevel
) {
  const rule = SECURITY_FILE_PERMISSIONS[ownerType as SecurityFileOwnerTypeValue];
  if (!rule || !hasOnePermission(user, rule[level])) throw forbidden();
}

/**
 * Throws unless the user may see the record itself: a restricted incident's
 * files are hidden like the incident, from everyone without the restricted
 * permission.
 */
export async function assertCanSeeSecurityFileOwner(
  user: AccessUser | null | undefined,
  ownerType: string,
  ownerId: string
) {
  if (ownerType !== SecurityFileOwnerType.INCIDENT) return;
  if (hasOnePermission(user, [P.SECURITY_VIEW_RESTRICTED_INCIDENTS])) return;
  const incident = await SecurityIncidents.findOneAsync(
    { _id: { $eq: ownerId } },
    { fields: { isRestricted: 1 } }
  );
  if (incident?.isRestricted) throw forbidden();
}
