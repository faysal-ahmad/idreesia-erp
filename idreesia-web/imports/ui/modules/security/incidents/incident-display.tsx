import React from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { Tag } from 'antd';

import { useLoggedInUser } from 'meteor/idreesia-common/hooks/common';
import { Permissions } from 'meteor/idreesia-common/constants';
import {
  SecurityIncidentActionTypeNames,
  SecurityIncidentPersonRoleNames,
  SecurityIncidentRootCauseCategoryNames,
  SecurityIncidentSeverityColors,
  SecurityIncidentSeverityNames,
  SecurityIncidentSourceNames,
  SecurityIncidentStatusColors,
  SecurityIncidentStatusNames,
  type SecurityIncidentActionTypeValue,
  type SecurityIncidentPersonRoleValue,
  type SecurityIncidentRootCauseCategoryValue,
  type SecurityIncidentSeverityValue,
  type SecurityIncidentSourceValue,
  type SecurityIncidentStatusValue,
} from 'meteor/idreesia-common/constants/security';

/**
 * Which incident actions to show. The server enforces every permission; this
 * only decides which buttons appear.
 */
export const useSecurityIncidentAccess = () => {
  const { user } = useLoggedInUser();
  const permissions = (user?.permissions ?? []) as string[];
  const has = (permission: string) => !!user?.isSuperAdmin || permissions.includes(permission);
  const canManage = has(Permissions.SECURITY_MANAGE_INCIDENTS);
  const canReport = has(Permissions.SECURITY_REPORT_INCIDENTS) || canManage;
  return {
    // Reporting and managing both include viewing.
    canView: has(Permissions.SECURITY_VIEW_INCIDENTS) || canReport,
    canReport,
    canManage,
    canViewRestricted: has(Permissions.SECURITY_VIEW_RESTRICTED_INCIDENTS),
    canManageSetup: has(Permissions.SECURITY_MANAGE_SETUP_DATA),
  };
};

/** A date the API sends as milliseconds. */
export const formatIncidentDate = (value?: string | null) =>
  value ? dayjs(Number(value)).format('DD MMM YYYY') : '';

/** A date and time the API sends as milliseconds. */
export const formatIncidentDateTime = (value?: string | null) =>
  value ? dayjs(Number(value)).format('DD MMM YYYY, hh:mm A') : '';

/** A picked calendar date, as the API takes it (milliseconds at the day's start). */
export const toDateVariable = (value?: Dayjs | null) =>
  value ? String(value.startOf('day').valueOf()) : null;

/** A picked date and time, as the API takes it. */
export const toDateTimeVariable = (value?: Dayjs | null) =>
  value ? String(value.valueOf()) : null;

/** A date from the API, for a DatePicker. */
export const fromDateValue = (value?: string | null) =>
  value ? dayjs(Number(value)) : undefined;

interface TagProps {
  value?: string | null;
}

export const IncidentStatusTag = ({ value }: TagProps) => {
  if (!value) return null;
  const status = value as SecurityIncidentStatusValue;
  return (
    <Tag color={SecurityIncidentStatusColors[status]}>
      {SecurityIncidentStatusNames[status] ?? value}
    </Tag>
  );
};

export const IncidentSeverityTag = ({ value }: TagProps) => {
  if (!value) return null;
  const severity = value as SecurityIncidentSeverityValue;
  return (
    <Tag color={SecurityIncidentSeverityColors[severity]}>
      {SecurityIncidentSeverityNames[severity] ?? value}
    </Tag>
  );
};

export const incidentSourceName = (value?: string | null) =>
  value ? SecurityIncidentSourceNames[value as SecurityIncidentSourceValue] ?? value : '';

export const incidentRoleName = (value?: string | null) =>
  value ? SecurityIncidentPersonRoleNames[value as SecurityIncidentPersonRoleValue] ?? value : '';

export const incidentActionTypeName = (value?: string | null) =>
  value ? SecurityIncidentActionTypeNames[value as SecurityIncidentActionTypeValue] ?? value : '';

export const incidentRootCauseCategoryName = (value?: string | null) =>
  value
    ? SecurityIncidentRootCauseCategoryNames[value as SecurityIncidentRootCauseCategoryValue] ??
      value
    : '';

/** Where an incident happened, in one line. */
export const incidentPlace = (incident: {
  event?: { name?: string | null } | null;
  booth?: { name?: string | null } | null;
  area?: { name?: string | null } | null;
  locationText?: string | null;
}) =>
  [incident.event?.name, incident.booth?.name, incident.area?.name, incident.locationText]
    .filter(Boolean)
    .join(', ');
