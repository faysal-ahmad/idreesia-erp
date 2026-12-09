import React from 'react';

import { KeepAlive } from '../../../layout';
import { matchPath, Redirect, Route, Switch, useLocation } from '../../../router';
import { MyEmploymentInfoPaths } from '../paths';
import { LeaveApplyScreen } from './leave-apply-screen';
import { LeaveRequestScreen } from './leave-request-screen';
import { LeaveScreen } from './leave-screen';

/**
 * My Employment Info → My leave. The year's leave stays mounted under a
 * request's detail screen and the apply form (KeepAlive), so going back
 * shows the same year.
 */
export const LeaveFeature = () => {
  const { pathname } = useLocation();
  const onList = Boolean(matchPath(pathname, { path: MyEmploymentInfoPaths.leave, exact: true }));

  return (
    <>
      <KeepAlive active={onList}>
        <LeaveScreen />
      </KeepAlive>
      <Switch>
        <Route exact path={MyEmploymentInfoPaths.leave} render={() => null} />
        <Route exact component={LeaveApplyScreen} path={MyEmploymentInfoPaths.leaveApply} />
        <Route exact component={LeaveRequestScreen} path={MyEmploymentInfoPaths.leaveRequestPattern} />
        <Redirect to={MyEmploymentInfoPaths.leave} />
      </Switch>
    </>
  );
};
