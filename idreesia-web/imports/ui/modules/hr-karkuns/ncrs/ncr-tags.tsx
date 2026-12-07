import React from 'react';
import { Tag } from 'antd';

import {
  KarkunNcrSeverityColors,
  KarkunNcrSeverityNames,
  KarkunNcrSourceNames,
  KarkunNcrStatusColors,
  KarkunNcrStatusNames,
  type KarkunNcrSeverityValue,
  type KarkunNcrSourceValue,
  type KarkunNcrStatusValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';

interface Props {
  value?: string | null;
}

/** Where a karkun NCR stands: open, investigating, action planned... */
export const KarkunNcrStatusTag = ({ value }: Props) => {
  if (!value) return null;
  const status = value as KarkunNcrStatusValue;
  return (
    <Tag color={KarkunNcrStatusColors[status]}>{KarkunNcrStatusNames[status] ?? value}</Tag>
  );
};

/** Minor, major or critical. */
export const KarkunNcrSeverityTag = ({ value }: Props) => {
  if (!value) return null;
  const severity = value as KarkunNcrSeverityValue;
  return (
    <Tag color={KarkunNcrSeverityColors[severity]}>
      {KarkunNcrSeverityNames[severity] ?? value}
    </Tag>
  );
};

export const karkunNcrSourceName = (value?: string | null) =>
  value ? KarkunNcrSourceNames[value as KarkunNcrSourceValue] ?? value : '';
