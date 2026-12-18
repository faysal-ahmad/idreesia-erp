import React from 'react';
import dayjs from 'dayjs';
import { Tag } from 'antd';

import { useLoggedInUser } from 'meteor/idreesia-common/hooks/common';
import { Permissions } from 'meteor/idreesia-common/constants';
import {
  SecurityLostFoundKindColors,
  SecurityLostFoundKindNames,
  SecurityLostFoundStatusColors,
  SecurityLostFoundStatusNames,
  type SecurityLostFoundKindValue,
  type SecurityLostFoundStatusValue,
} from 'meteor/idreesia-common/constants/security';

/** Whether the user may work the lost & found register. The server enforces it. */
export const useSecurityLostFoundAccess = () => {
  const { user } = useLoggedInUser();
  const permissions = (user?.permissions ?? []) as string[];
  return {
    canManage: !!user?.isSuperAdmin || permissions.includes(Permissions.SECURITY_MANAGE_LOST_FOUND),
  };
};

interface TagProps {
  value?: string | null;
}

export const LostFoundKindTag = ({ value }: TagProps) => {
  if (!value) return null;
  const kind = value as SecurityLostFoundKindValue;
  return <Tag color={SecurityLostFoundKindColors[kind]}>{SecurityLostFoundKindNames[kind] ?? value}</Tag>;
};

export const LostFoundStatusTag = ({ value }: TagProps) => {
  if (!value) return null;
  const status = value as SecurityLostFoundStatusValue;
  return (
    <Tag color={SecurityLostFoundStatusColors[status]}>
      {SecurityLostFoundStatusNames[status] ?? value}
    </Tag>
  );
};

/** A date and time the API sends as milliseconds. */
export const formatLostFoundTime = (value?: string | null) =>
  value ? dayjs(Number(value)).format('DD MMM YYYY, hh:mm A') : '';

/** Where an item was lost or found, in one line. */
export const lostFoundPlace = (item: {
  event?: { name?: string | null } | null;
  area?: { name?: string | null } | null;
  locationText?: string | null;
}) => [item.event?.name, item.area?.name, item.locationText].filter(Boolean).join(', ');
