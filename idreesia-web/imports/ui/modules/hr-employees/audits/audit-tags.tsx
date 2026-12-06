import React from 'react';
import { Tag } from 'antd';

import {
  AuditFindingResultColors,
  AuditFindingResultNames,
  HrAuditStatusColors,
  HrAuditStatusNames,
  type AuditFindingResultValue,
  type HrAuditStatusValue,
} from 'meteor/idreesia-common/constants/hr/qms';

interface Props {
  value?: string | null;
}

/** Planned, in progress, completed or cancelled. */
export const HrAuditStatusTag = ({ value }: Props) => {
  if (!value) return null;
  const status = value as HrAuditStatusValue;
  return <Tag color={HrAuditStatusColors[status]}>{HrAuditStatusNames[status] ?? value}</Tag>;
};

/** What the auditor found for one checklist item. */
export const AuditFindingResultTag = ({ value }: Props) => {
  if (!value) return <Tag>Not checked</Tag>;
  const result = value as AuditFindingResultValue;
  return (
    <Tag color={AuditFindingResultColors[result]}>{AuditFindingResultNames[result] ?? value}</Tag>
  );
};
