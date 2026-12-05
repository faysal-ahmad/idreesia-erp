import React from 'react';
import { Tag } from 'antd';

import {
  AppraisalStatusColors,
  AppraisalStatusNames,
  type AppraisalStatusValue,
} from 'meteor/idreesia-common/constants/hr/qms';

interface Props {
  status?: string | null;
}

/** Where an appraisal stands: draft, submitted, reviewed... */
const AppraisalStatusTag = ({ status }: Props) => {
  if (!status) return null;
  const value = status as AppraisalStatusValue;
  return <Tag color={AppraisalStatusColors[value]}>{AppraisalStatusNames[value] ?? status}</Tag>;
};

/** "3.67 / 5", or a dash before it is submitted. */
export const formatOverallRating = (rating?: number | null) =>
  rating == null ? '-' : `${Number(rating.toFixed(2))} / 5`;

/** The label of the whole-number rating nearest the overall one. */
export const describeOverallRating = (
  rating: number | null | undefined,
  labels: (string | null)[] | null | undefined
) => {
  if (rating == null || !labels?.length) return '';
  const index = Math.min(labels.length, Math.max(1, Math.round(rating))) - 1;
  return labels[index] ?? '';
};

export default AppraisalStatusTag;
