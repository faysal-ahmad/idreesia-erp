import React from 'react';
import { Tag } from 'antd';

import {
  KarkunCompetenceStatusColors,
  KarkunCompetenceStatusNames,
  type KarkunCompetenceStatusValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';

interface Props {
  status?: string | null;
}

/** Where a karkun stands against a competency: met, expiring, missing... */
const KarkunCompetenceStatusTag = ({ status }: Props) => {
  if (!status) return null;
  const value = status as KarkunCompetenceStatusValue;
  return (
    <Tag color={KarkunCompetenceStatusColors[value]}>
      {KarkunCompetenceStatusNames[value] ?? status}
    </Tag>
  );
};

export default KarkunCompetenceStatusTag;
