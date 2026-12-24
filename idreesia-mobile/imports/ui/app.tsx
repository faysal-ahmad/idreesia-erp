import React, { useEffect, useState } from 'react';
import { ErrorBlock, NoticeBar, SpinLoading } from 'antd-mobile';

import { getBackendUrl } from '/imports/startup/backend';
import { setMonitoringUser } from '/imports/startup/monitoring';
import {
  AccountPaths,
  AccountScreen,
  ChangePasswordScreen,
  OfflineFilesScreen,
  QuickLoginScreen,
  TwoFactorScreen,
} from './account';
import { useEnvironmentSwitchState } from './auth/environment-switch';
import { ForgotPasswordScreen, LoginScreen } from './auth/screens';
import { ChatPaths, ChatScreen } from './chat';
import { HomePaths, HomeScreen } from './home';
import { useAuthState } from './hooks';
import { AppTabBar, isTabRoot, NavigationTracker } from './layout';
import { pruneOfflineFiles } from './offline';
import { AppsPaths, ModulesScreen, renderModuleRoutes } from './apps';
import { Redirect, Route, Switch, useLocation } from './router';
import { WorkspacesPaths, WorkspacesStack } from './workspaces';

const SignedOutRoutes = () => (
  <Switch>
    <Route exact path="/login" component={LoginScreen} />
    <Route exact path="/forgot-password" component={ForgotPasswordScreen} />
    {/* Public chat with the team; needs no account (imports/ui/chat). */}
    <Route exact path={ChatPaths.chat} component={ChatScreen} />
    <Redirect to="/login" />
  </Switch>
);

// Home tab (the default after signing in), Workspaces tab, Apps tab → module → feature
// (see imports/ui/apps), and the Account tab. The tab bar only shows on the tabs' root screens; drill-down screens
// are full-screen with a back arrow.
const SignedInRoutes = () => {
  const { pathname } = useLocation();
  return (
    <div className="signed-in">
      <div className="signed-in-content">
        <Switch>
          <Route exact path={HomePaths.home} component={HomeScreen} />
          {/* Workspaces tab and the workspace screens opened from it. */}
          <Route path={WorkspacesPaths.root} component={WorkspacesStack} />
          <Route exact path={AppsPaths.apps} component={ModulesScreen} />
          <Route exact path={AccountPaths.account} component={AccountScreen} />
          <Route exact path={AccountPaths.changePassword} component={ChangePasswordScreen} />
          <Route exact path={AccountPaths.offlineFiles} component={OfflineFilesScreen} />
          <Route exact path={AccountPaths.twoFactor} component={TwoFactorScreen} />
          <Route exact path={AccountPaths.quickLogin} component={QuickLoginScreen} />
          {renderModuleRoutes()}
          <Redirect to={HomePaths.home} />
        </Switch>
      </div>
      {isTabRoot(pathname) && <AppTabBar pathname={pathname} />}
    </div>
  );
};

const App = () => {
  const { userId, loggingIn, connected, status } = useAuthState();
  // While a login moves to another environment, the login screen stays up
  // under the switching message (ui/auth/accounts.ts).
  const environmentSwitch = useEnvironmentSwitchState();
  // Only the startup resume of a stored session gets the splash. An
  // interactive login also sets loggingIn, and swapping the screen out then
  // would remount the login form and wipe what the user typed.
  const [startupSettled, setStartupSettled] = useState(!loggingIn);
  useEffect(() => {
    if (!loggingIn) setStartupSettled(true);
  }, [loggingIn]);

  useEffect(() => {
    setMonitoringUser(userId);
  }, [userId]);

  // Files saved on this device by someone else (e.g. a session ended elsewhere) go.
  useEffect(() => {
    if (userId) pruneOfflineFiles().catch(() => undefined);
  }, [userId]);

  if (!getBackendUrl()) {
    return (
      <div className="app-center">
        <ErrorBlock
          fullPage
          status="default"
          title="Backend not configured"
          description="Set public.backendUrl in the Meteor settings for this app."
        />
      </div>
    );
  }

  let content;
  if (!startupSettled && !userId) {
    content = (
      <div className="app-center">
        <SpinLoading color="primary" style={{ '--size': '40px' }} />
      </div>
    );
  } else {
    content =
      userId && environmentSwitch === 'idle' ? <SignedInRoutes /> : <SignedOutRoutes />;
  }

  return (
    <div className="app">
      <NavigationTracker />
      {!connected && status && (
        <NoticeBar
          className="connection-notice"
          color="alert"
          content={
            status === 'connecting'
              ? 'Connecting to server…'
              : 'Offline. Showing saved data. Reconnecting to server…'
          }
        />
      )}
      {content}
      {environmentSwitch === 'switching' && (
        <div className="environment-switch" role="status">
          <SpinLoading color="primary" style={{ '--size': '40px' }} />
          <div>Switching to Test Environment…</div>
        </div>
      )}
    </div>
  );
};

export default App;
