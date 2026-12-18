import { Permissions } from 'meteor/idreesia-common/constants';
import type { SecurityIncidentAccess } from 'meteor/idreesia-common/server/business-logic/security/incidents';
import { hasOnePermission } from 'meteor/idreesia-common/server/graphql-api/security';

type AccessUser = Parameters<typeof hasOnePermission>[0];

/** Whether the user may see restricted incidents. */
export const incidentAccessOf = (user: AccessUser): SecurityIncidentAccess => ({
  canSeeRestricted: hasOnePermission(user, [Permissions.SECURITY_VIEW_RESTRICTED_INCIDENTS]),
});

/** Whether the user may see incidents at all (reporting and managing include it). */
export const canViewIncidents = (user: AccessUser) =>
  hasOnePermission(user, [
    Permissions.SECURITY_REPORT_INCIDENTS,
    Permissions.SECURITY_VIEW_INCIDENTS,
    Permissions.SECURITY_MANAGE_INCIDENTS,
  ]);
