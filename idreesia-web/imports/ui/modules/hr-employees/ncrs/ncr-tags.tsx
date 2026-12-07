import React from 'react';
import { Tag } from 'antd';

import {
  NcrSeverityColors,
  NcrSeverityNames,
  NcrSourceNames,
  NcrStatusColors,
  NcrStatusNames,
  type NcrSeverityValue,
  type NcrSourceValue,
  type NcrStatusValue,
} from 'meteor/idreesia-common/constants/hr/qms';

interface Props {
  value?: string | null;
}

/** Where an NCR stands: open, investigating, action planned... */
export const NcrStatusTag = ({ value }: Props) => {
  if (!value) return null;
  const status = value as NcrStatusValue;
  return <Tag color={NcrStatusColors[status]}>{NcrStatusNames[status] ?? value}</Tag>;
};

/** Minor, major or critical. */
export const NcrSeverityTag = ({ value }: Props) => {
  if (!value) return null;
  const severity = value as NcrSeverityValue;
  return <Tag color={NcrSeverityColors[severity]}>{NcrSeverityNames[severity] ?? value}</Tag>;
};

export const ncrSourceName = (value?: string | null) =>
  value ? NcrSourceNames[value as NcrSourceValue] ?? value : '';
