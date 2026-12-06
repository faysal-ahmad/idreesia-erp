import React from 'react';
import { Tag } from 'antd';

import {
  CompetenceStatusColors,
  CompetenceStatusNames,
  type CompetenceStatusValue,
} from 'meteor/idreesia-common/constants/hr/qms';

interface Props {
  status?: string | null;
}

/** Where a person stands against a competency: met, expiring, missing... */
const CompetenceStatusTag = ({ status }: Props) => {
  if (!status) return null;
  const value = status as CompetenceStatusValue;
  return (
    <Tag color={CompetenceStatusColors[value]}>{CompetenceStatusNames[value] ?? status}</Tag>
  );
};

export default CompetenceStatusTag;
