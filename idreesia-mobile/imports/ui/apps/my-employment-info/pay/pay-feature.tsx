import React from 'react';

import { KeepAlive } from '../../../layout';
import { matchPath, Redirect, Route, Switch, useLocation } from '../../../router';
import { MyEmploymentInfoPaths } from '../paths';
import { PayScreen } from './pay-screen';
import { SalaryScreen } from './salary-screen';

/**
 * My Employment Info → My pay. The year stays mounted under a month's
 * salary (KeepAlive), so going back shows the same year.
 */
export const PayFeature = () => {
  const { pathname } = useLocation();
  const onList = Boolean(matchPath(pathname, { path: MyEmploymentInfoPaths.pay, exact: true }));

  return (
    <>
      <KeepAlive active={onList}>
        <PayScreen />
      </KeepAlive>
      <Switch>
        <Route exact path={MyEmploymentInfoPaths.pay} render={() => null} />
        <Route exact component={SalaryScreen} path={MyEmploymentInfoPaths.salaryPattern} />
        <Redirect to={MyEmploymentInfoPaths.pay} />
      </Switch>
    </>
  );
};
