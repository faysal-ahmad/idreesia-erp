import React from 'react';
import { Redirect } from 'react-router-dom';
import { Empty, Spin } from 'antd';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';

import useCorrespondenceAccess from './common/use-correspondence-access';
import useInboxes from './common/use-inboxes';
import { default as paths } from './submodule-paths';

/** Opens the first page the user has access to: an inbox, if there is one. */
const Home = () => {
  useBreadcrumbs([ModuleNames.correspondence]);
  const { inboxes, loading } = useInboxes();
  const { canManageInboxes, canManageIssueCategories, canViewPermissions } =
    useCorrespondenceAccess();

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (inboxes.length > 0) return <Redirect to={paths.inboxPath(inboxes[0]._id)} />;
  if (canManageInboxes) return <Redirect to={paths.manageInboxesPath} />;
  if (canManageIssueCategories) return <Redirect to={paths.issueCategoriesPath} />;
  if (canViewPermissions) return <Redirect to={paths.permissionsPath} />;
  return <Empty description="There are no inboxes yet." />;
};

export default Home;
