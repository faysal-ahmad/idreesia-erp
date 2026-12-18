import React from 'react';
import { Tag } from 'antd';

import { useLoggedInUser } from 'meteor/idreesia-common/hooks/common';
import { Permissions } from 'meteor/idreesia-common/constants';
import {
  SecurityDrillOutcomeColors,
  SecurityDrillOutcomeNames,
  SecurityDrillTypeNames,
  SecurityInspectionResultColors,
  SecurityInspectionResultNames,
  SecurityInspectionStatusColors,
  SecurityInspectionStatusNames,
  SecurityRiskLevelColors,
  SecurityRiskLevelNames,
  SecurityRiskStatusColors,
  SecurityRiskStatusNames,
  type SecurityDrillOutcomeValue,
  type SecurityDrillTypeValue,
  type SecurityInspectionResultValue,
  type SecurityInspectionStatusValue,
  type SecurityRiskLevelValue,
  type SecurityRiskStatusValue,
} from 'meteor/idreesia-common/constants/security';

/**
 * Which risk, inspection and drill actions to show. The server enforces
 * every permission; this only decides which pages and buttons appear.
 */
export const useSecurityQmsAccess = () => {
  const { user } = useLoggedInUser();
  const permissions = (user?.permissions ?? []) as string[];
  const has = (permission: string) => !!user?.isSuperAdmin || permissions.includes(permission);
  const canManageRisks = has(Permissions.SECURITY_MANAGE_RISKS);
  const canManageInspections = has(Permissions.SECURITY_MANAGE_INSPECTIONS);
  const canView = has(Permissions.SECURITY_VIEW_QMS);
  return {
    // Each Manage includes viewing what it manages.
    canViewRisks: canView || canManageRisks,
    canViewInspections: canView || canManageInspections,
    canManageRisks,
    canManageInspections,
  };
};

interface TagProps {
  value?: string | null;
}

/** A risk level, with its score when given (e.g. "High · 12"). */
export const RiskLevelTag = ({ value, score }: TagProps & { score?: number | null }) => {
  if (!value) return null;
  const level = value as SecurityRiskLevelValue;
  return (
    <Tag color={SecurityRiskLevelColors[level]}>
      {SecurityRiskLevelNames[level] ?? value}
      {score ? ` · ${score}` : ''}
    </Tag>
  );
};

export const RiskStatusTag = ({ value }: TagProps) => {
  if (!value) return null;
  const status = value as SecurityRiskStatusValue;
  return <Tag color={SecurityRiskStatusColors[status]}>{SecurityRiskStatusNames[status] ?? value}</Tag>;
};

export const InspectionStatusTag = ({ value }: TagProps) => {
  if (!value) return null;
  const status = value as SecurityInspectionStatusValue;
  return (
    <Tag color={SecurityInspectionStatusColors[status]}>
      {SecurityInspectionStatusNames[status] ?? value}
    </Tag>
  );
};

export const InspectionResultTag = ({ value }: TagProps) => {
  if (!value) return null;
  const result = value as SecurityInspectionResultValue;
  return (
    <Tag color={SecurityInspectionResultColors[result]}>
      {SecurityInspectionResultNames[result] ?? value}
    </Tag>
  );
};

export const DrillOutcomeTag = ({ value }: TagProps) => {
  if (!value) return null;
  const outcome = value as SecurityDrillOutcomeValue;
  return (
    <Tag color={SecurityDrillOutcomeColors[outcome]}>
      {SecurityDrillOutcomeNames[outcome] ?? value}
    </Tag>
  );
};

export const drillTypeName = (value?: string | null) =>
  value ? SecurityDrillTypeNames[value as SecurityDrillTypeValue] ?? value : '';

/** A place in one line: event, booth, area. */
export const qmsPlace = (record: {
  event?: { name?: string | null } | null;
  booth?: { name?: string | null } | null;
  area?: { name?: string | null } | null;
}) => [record.event?.name, record.booth?.name, record.area?.name].filter(Boolean).join(', ');

export const multiline = (text?: string | null) =>
  text ? <span style={{ whiteSpace: 'pre-wrap' }}>{text}</span> : '-';
