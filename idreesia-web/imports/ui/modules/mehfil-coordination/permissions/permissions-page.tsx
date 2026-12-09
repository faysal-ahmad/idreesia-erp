import React from 'react';
import { type RouteComponentProps } from 'react-router-dom';
import { parse } from 'query-string';
import { Empty, Tabs } from 'antd';

import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';

import { useMehfilCoordinationAccess } from '../common/use-mehfil-coordination-access';
import PermissionsTab from './permissions-tab';
import UserGroupsTab from './user-groups-tab';

const TABS = [
  { key: 'permissions', label: 'Permissions', children: <PermissionsTab /> },
  { key: 'user-groups', label: 'User Groups', children: <UserGroupsTab /> },
];

/**
 * Who holds the Mehfil Coordination permissions, and its user groups.
 */
const PermissionsPage = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['Mehfil Coordination', 'Administration', 'Permissions']);
  const { canManagePermissions } = useMehfilCoordinationAccess();
  const requested = String(parse(location.search).tab ?? '');
  const activeKey = TABS.some((t) => t.key === requested) ? requested : TABS[0].key;

  if (!canManagePermissions) {
    return (
      <Empty
        description="You do not have permission to manage the Mehfil Coordination permissions."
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
