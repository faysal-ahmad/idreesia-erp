import React from 'react';
import { type RouteComponentProps } from 'react-router-dom';
import { parse } from 'query-string';
import { useApolloClient } from '@apollo/client/react';
import { SyncOutlined } from '@ant-design/icons';
import { Button, Empty, Tabs } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';

import useCorrespondenceAccess from '../common/use-correspondence-access';
import PermissionsTab from './permissions-tab';
import UserGroupsTab from './user-groups-tab';

// The query behind each tab, for the refresh button.
const TAB_QUERIES: Record<string, string> = {
  permissions: 'correspondencePermissionAssignments',
  'user-groups': 'correspondenceUserGroups',
};

const tabs = (canManage: boolean) => [
  { key: 'permissions', label: 'Permissions', children: <PermissionsTab canManage={canManage} /> },
  { key: 'user-groups', label: 'User Groups', children: <UserGroupsTab canManage={canManage} /> },
];

/**
 * Who holds the Correspondence permissions, and its user groups.
 */
const PermissionsPage = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs([ModuleNames.correspondence, 'Administration', 'Permissions']);
  const client = useApolloClient();
  const { canViewPermissions, canManagePermissions } = useCorrespondenceAccess();
  // View Permissions alone shows the same tabs, without the controls that change anything.
  const TABS = tabs(canManagePermissions);
  const requested = String(parse(location.search).tab ?? '');
  const activeKey = TABS.some((t) => t.key === requested) ? requested : TABS[0].key;

  const handleRefresh = () => {
    client.refetchQueries({ include: [TAB_QUERIES[activeKey]] }).then(() => {
      message.success('Data Reloaded', 2);
    });
  };

  if (!canViewPermissions) {
    return (
      <Empty
        description="You do not have permission to view the Correspondence permissions."
        style={{ padding: '80px 0' }}
      />
    );
  }

  return (
    <Tabs
      activeKey={activeKey}
      items={TABS}
      destroyOnHidden
      tabBarExtraContent={
        <Button icon={<SyncOutlined />} onClick={handleRefresh} title="Reload Data" />
      }
      onChange={(key) => history.replace(`${location.pathname}?tab=${key}`)}
    />
  );
};

export default PermissionsPage;
