import React from 'react';
import { Tag } from 'antd';

import {
  KarkunAuditFindingResultColors,
  KarkunAuditFindingResultNames,
  KarkunAuditStatusColors,
  KarkunAuditStatusNames,
  type KarkunAuditFindingResultValue,
  type KarkunAuditStatusValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';

interface Props {
  value?: string | null;
}

/** Planned, in progress, completed or cancelled. */
export const KarkunAuditStatusTag = ({ value }: Props) => {
  if (!value) return null;
  const status = value as KarkunAuditStatusValue;
  return (
    <Tag color={KarkunAuditStatusColors[status]}>{KarkunAuditStatusNames[status] ?? value}</Tag>
  );
};

/** What the auditor found for one checklist item. */
export const KarkunAuditFindingResultTag = ({ value }: Props) => {
  if (!value) return <Tag>Not checked</Tag>;
  const result = value as KarkunAuditFindingResultValue;
  return (
    <Tag color={KarkunAuditFindingResultColors[result]}>
      {KarkunAuditFindingResultNames[result] ?? value}
    </Tag>
  );
};
