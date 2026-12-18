import { Permissions } from 'meteor/idreesia-common/constants';
import type { SecurityQmsDashboardAccess } from 'meteor/idreesia-common/server/business-logic/security/security-qms-dashboard';
import { hasOnePermission } from 'meteor/idreesia-common/server/graphql-api/security';

import { canViewIncidents, incidentAccessOf } from '../incident/access';

type AccessUser = Parameters<typeof hasOnePermission>[0];

/** Everyone who sees some part of the Incidents & Quality dashboard. */
export const SECURITY_QMS_DASHBOARD_PERMISSIONS = [
  Permissions.SECURITY_REPORT_INCIDENTS,
  Permissions.SECURITY_VIEW_INCIDENTS,
  Permissions.SECURITY_MANAGE_INCIDENTS,
  Permissions.SECURITY_VIEW_RESTRICTIONS,
  Permissions.SECURITY_MANAGE_RESTRICTIONS,
  Permissions.SECURITY_VIEW_QMS,
  Permissions.SECURITY_MANAGE_RISKS,
  Permissions.SECURITY_MANAGE_INSPECTIONS,
];

/** Which parts of the dashboard the user may see. Each Manage includes its View. */
export const securityQmsDashboardAccessOf = (user: AccessUser): SecurityQmsDashboardAccess => ({
  incidents: canViewIncidents(user) ? incidentAccessOf(user) : null,
  restrictions: hasOnePermission(user, [
    Permissions.SECURITY_VIEW_RESTRICTIONS,
    Permissions.SECURITY_MANAGE_RESTRICTIONS,
  ]),
  risks: hasOnePermission(user, [Permissions.SECURITY_VIEW_QMS, Permissions.SECURITY_MANAGE_RISKS]),
  inspections: hasOnePermission(user, [
    Permissions.SECURITY_VIEW_QMS,
    Permissions.SECURITY_MANAGE_INSPECTIONS,
  ]),
});
