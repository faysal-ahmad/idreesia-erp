import React, { Suspense, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Layout, Breadcrumb, Space } from 'antd';
import type { BreadcrumbProps } from 'antd';
import { type RouteComponentProps } from 'react-router';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { useLoggedInUser } from 'meteor/idreesia-common/hooks/common';
import HeaderContent from './header-content';
import SidebarContent from './sidebar-content';
import MainContent from './main-content';
import { VideoCallProvider } from '/imports/ui/modules/common/video-call';
import { PageHelpButton, PageHelpProvider } from '/imports/ui/modules/common/page-help';

// Only loaded in the modules that have it.
const TranscriptionTool = React.lazy(
  () => import('/imports/ui/modules/common/transcription/transcription-tool')
);

/** Each also needs its own translation, in common/transcription/translations.ts. */
const TRANSCRIPTION_MODULES: string[] = [
  ModuleNames.hrEmployees,
  ModuleNames.hrKarkuns,
  ModuleNames.correspondence,
  ModuleNames.security,
];

interface LayoutRootState {
  activeModuleName?: string | null;
  breadcrumbs?: unknown[];
}

type Props = RouteComponentProps;

export const LoggedInRoute = ({ location, history }: Props) => {
  const breadcrumbs = useSelector(
    (state: LayoutRootState) => state.breadcrumbs ?? []
  );
  const activeModuleName = useSelector(
    (state: LayoutRootState) => state.activeModuleName
  );
  const { user, userLoading } = useLoggedInUser();

  useEffect(() => {
    const { pathname, search, hash } = location;
    if (pathname === '/inventory' || pathname.startsWith('/inventory/')) {
      history.replace(`/stores${pathname.slice('/inventory'.length)}${search}${hash}`);
    }
  }, [history, location]);

  if (userLoading) return null;

  const getBreadcrumbs = () => {
    let retVal = null;
    const breadcrumbItems: BreadcrumbProps['items'] = [];
    if (breadcrumbs.length > 0) {
      breadcrumbs.forEach((breadcrumb) => {
        breadcrumbItems.push({ title: String(breadcrumb) });
      });

      retVal = (
        <div className="page-header-bar">
          <Breadcrumb items={breadcrumbItems} />
          <Space>
            {activeModuleName && TRANSCRIPTION_MODULES.includes(activeModuleName) ? (
              <Suspense fallback={null}>
                {/* Its texts don't go along to another module. */}
                <TranscriptionTool key={activeModuleName} moduleName={activeModuleName} />
              </Suspense>
            ) : null}
            <PageHelpButton />
          </Space>
        </div>
      );
    }

    return retVal;
  };

  return (
    <VideoCallProvider>
      <Layout className="app-shell">
        <HeaderContent location={location} history={history} user={user} />
        <Layout className="app-shell-body">
          <SidebarContent history={history} />
          <PageHelpProvider>
            <Layout className="app-shell-content" style={{ padding: '0 24px 24px' }}>
              {getBreadcrumbs()}
              <MainContent />
            </Layout>
          </PageHelpProvider>
        </Layout>
      </Layout>
    </VideoCallProvider>
  );
};
