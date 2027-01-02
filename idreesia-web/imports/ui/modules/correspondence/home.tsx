import React from 'react';
import { Redirect } from 'react-router-dom';
import { Empty } from 'antd';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';

import useCorrespondenceAccess from './common/use-correspondence-access';
import { default as paths } from './submodule-paths';

/** Opens the first list in the sidebar that the user has access to. */
const Home = () => {
  useBreadcrumbs([ModuleNames.correspondence]);
  const {
    canViewConversations,
    canViewPeghamTokens,
    canUseAiAssistant,
    canViewSetupData,
    canViewPermissions,
  } = useCorrespondenceAccess();

  if (canViewConversations) return <Redirect to={paths.conversationsPath} />;
  if (canViewPeghamTokens) return <Redirect to={paths.peghamTokensPath} />;
  if (canUseAiAssistant) return <Redirect to={paths.aiAssistantPath} />;
  if (canViewSetupData) return <Redirect to={paths.issueCategoriesPath} />;
  if (canViewPermissions) return <Redirect to={paths.permissionsPath} />;
  return <Empty description="You don't have access to any page here." />;
};

export default Home;
