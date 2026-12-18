import React from 'react';
import { type RouteComponentProps } from 'react-router-dom';
import { parse } from 'query-string';
import { Tabs } from 'antd';

import { Permissions } from 'meteor/idreesia-common/constants';
import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';

import usePurchasingAccess from '../common/use-purchasing-access';

import PermissionsTab from './permissions-tab';
import UserGroupsTab from './user-groups-tab';

const tabs = (canManage: boolean) => [
  { key: 'permissions', label: 'Permissions', children: <PermissionsTab canManage={canManage} /> },
  { key: 'user-groups', label: 'User Groups', children: <UserGroupsTab canManage={canManage} /> },
];

/** Who holds the Purchasing permissions, and the Purchasing user groups. */
const PermissionsPage = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['Purchasing', 'Administration', 'Permissions']);
  const { can } = usePurchasingAccess();
  // View Permissions alone shows the same tabs, without the controls that change anything.
  const TABS = tabs(can(Permissions.PURCHASING_MANAGE_PERMISSIONS));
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
