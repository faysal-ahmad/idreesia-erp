import React from 'react';
import dayjs from 'dayjs';
import { Tag } from 'antd';

import { useLoggedInUser } from 'meteor/idreesia-common/hooks/common';
import { Permissions } from 'meteor/idreesia-common/constants';
import {
  SecurityRestrictionCardKindNames,
  SecurityRestrictionMatchNames,
  SecurityRestrictionScopeNames,
  SecurityRestrictionStateColors,
  SecurityRestrictionStateNames,
  SecurityRestrictionTypeColors,
  SecurityRestrictionTypeNames,
  type SecurityRestrictionCardKindValue,
  type SecurityRestrictionMatchValue,
  type SecurityRestrictionScopeValue,
  type SecurityRestrictionStateValue,
  type SecurityRestrictionTypeValue,
} from 'meteor/idreesia-common/constants/security';

/**
 * Which ban / watch list actions to show. The server enforces every
 * permission; this only decides which buttons appear.
 */
export const useSecurityRestrictionAccess = () => {
  const { user } = useLoggedInUser();
  const permissions = (user?.permissions ?? []) as string[];
  const has = (permission: string) => !!user?.isSuperAdmin || permissions.includes(permission);
  const canManage = has(Permissions.SECURITY_MANAGE_RESTRICTIONS);
  return {
    canView: has(Permissions.SECURITY_VIEW_RESTRICTIONS) || canManage,
    canManage,
  };
};

interface TagProps {
  value?: string | null;
}

export const RestrictionTypeTag = ({ value }: TagProps) => {
  if (!value) return null;
  const type = value as SecurityRestrictionTypeValue;
  return (
    <Tag color={SecurityRestrictionTypeColors[type]}>{SecurityRestrictionTypeNames[type] ?? value}</Tag>
  );
};

export const RestrictionStateTag = ({ value }: TagProps) => {
  if (!value) return null;
  const state = value as SecurityRestrictionStateValue;
  return (
    <Tag color={SecurityRestrictionStateColors[state]}>
      {SecurityRestrictionStateNames[state] ?? value}
    </Tag>
  );
};

export const restrictionScopeName = (value?: string | null) =>
  value ? SecurityRestrictionScopeNames[value as SecurityRestrictionScopeValue] ?? value : '';

export const restrictionMatchName = (value?: string | null) =>
  value ? SecurityRestrictionMatchNames[value as SecurityRestrictionMatchValue] ?? value : '';

export const restrictionCardKindName = (value?: string | null) =>
  value
    ? SecurityRestrictionCardKindNames[value as SecurityRestrictionCardKindValue] ?? value
    : '';

/** A date the API sends as milliseconds. */
export const formatRestrictionDate = (value?: string | null) =>
  value ? dayjs(Number(value)).format('DD MMM YYYY') : '';

/** From when to when an entry applies, in one line. */
export const restrictionPeriod = (entry: {
  effectiveFrom?: string | null;
  effectiveTo?: string | null;
}) =>
  entry.effectiveTo
    ? `${formatRestrictionDate(entry.effectiveFrom)} – ${formatRestrictionDate(entry.effectiveTo)}`
    : `From ${formatRestrictionDate(entry.effectiveFrom)}, until lifted`;

/** The person an entry names: their record's name, or the name entered. */
export const restrictionPersonName = (entry: {
  name?: string | null;
  person?: { sharedData?: { name?: string | null } | null } | null;
}) => entry.person?.sharedData?.name || entry.name || '';
