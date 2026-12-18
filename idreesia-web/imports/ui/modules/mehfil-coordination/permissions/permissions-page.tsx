import React from 'react';
import { type RouteComponentProps } from 'react-router-dom';
import { parse } from 'query-string';
import { Empty, Tabs } from 'antd';

import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';

import { useMehfilCoordinationAccess } from '../common/use-mehfil-coordination-access';
import PermissionsTab from './permissions-tab';
import UserGroupsTab from './user-groups-tab';

const tabs = (canManage: boolean) => [
  { key: 'permissions', label: 'Permissions', children: <PermissionsTab canManage={canManage} /> },
  { key: 'user-groups', label: 'User Groups', children: <UserGroupsTab canManage={canManage} /> },
];

/**
 * Who holds the Mehfil Coordination permissions, and its user groups.
 */
const PermissionsPage = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['Mehfil Coordination', 'Administration', 'Permissions']);
  const { canViewPermissions, canManagePermissions } = useMehfilCoordinationAccess();
  // View Permissions alone shows the same tabs, without the controls that change anything.
  const TABS = tabs(canManagePermissions);
  const requested = String(parse(location.search).tab ?? '');
  const activeKey = TABS.some((t) => t.key === requested) ? requested : TABS[0].key;

  if (!canViewPermissions) {
    return (
      <Empty
        description="You do not have permission to view the Mehfil Coordination permissions."
        style={{ padding: '80px 0' }}
      />
    );
  }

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
