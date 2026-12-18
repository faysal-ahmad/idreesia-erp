import React from 'react';
import { type RouteComponentProps } from 'react-router-dom';
import { parse } from 'query-string';
import { Tabs } from 'antd';

import { Permissions } from 'meteor/idreesia-common/constants';
import { useBreadcrumbs, useLoggedInUser } from 'meteor/idreesia-common/hooks/common';

import PermissionsTab from './permissions-tab';
import UserGroupsTab from './user-groups-tab';

const tabs = (canManage: boolean) => [
  { key: 'permissions', label: 'Permissions', children: <PermissionsTab canManage={canManage} /> },
  { key: 'user-groups', label: 'User Groups', children: <UserGroupsTab canManage={canManage} /> },
];

/** Who holds the HR - Employees permissions, and its user groups. */
const PermissionsPage = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['HR - Employees', 'Administration', 'Permissions']);
  const { user } = useLoggedInUser();
  // View Permissions alone shows the same tabs, without the controls that change anything.
  const canManage =
    !!user?.isSuperAdmin ||
    ((user?.permissions ?? []) as string[]).includes(Permissions.HR_EMPLOYEES_MANAGE_PERMISSIONS);
  const TABS = tabs(canManage);
  const requested = String(parse(location.search).tab ?? '');
  const activeKey = TABS.some((t) => t.key === requested) ? requested : TABS[0].key;

  return (
    <Tabs
      activeKey={activeKey}
      items={TABS}
      destroyOnHidden
      onChange={(key) => history.replace(`${location.pathname}?tab=${key}`)}
    />
  );
};

export default PermissionsPage;
