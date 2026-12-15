import React from 'react';
import dayjs from 'dayjs';
import { Tag } from 'antd';

interface Props {
  stay: {
    cancelledDate?: string | null;
    isExpired?: boolean | null;
    fromDate?: string | null;
  };
}

/** Where a night stay stands: cancelled, expired, not started yet, or valid. */
const StayStatusTag = ({ stay }: Props) => {
  if (stay.cancelledDate) return <Tag>Cancelled</Tag>;
  if (stay.isExpired) return <Tag color="red">Expired</Tag>;
  if (stay.fromDate && dayjs().isBefore(dayjs(Number(stay.fromDate)), 'day')) {
    return <Tag color="blue">Upcoming</Tag>;
  }
  return <Tag color="green">Valid</Tag>;
};

export default StayStatusTag;
