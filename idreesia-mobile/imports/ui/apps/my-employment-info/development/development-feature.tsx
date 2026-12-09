import React from 'react';

import { KeepAlive } from '../../../layout';
import { matchPath, Redirect, Route, Switch, useLocation } from '../../../router';
import { MyEmploymentInfoPaths } from '../paths';
import { AppraisalScreen } from './appraisal-screen';
import { DevelopmentScreen } from './development-screen';

/**
 * My Employment Info → My development. The tabs stay mounted under an
 * appraisal (KeepAlive), so going back shows the same tab.
 */
export const DevelopmentFeature = () => {
  const { pathname } = useLocation();
  const onList = Boolean(matchPath(pathname, { path: MyEmploymentInfoPaths.development, exact: true }));

  return (
    <>
      <KeepAlive active={onList}>
        <DevelopmentScreen />
      </KeepAlive>
      <Switch>
        <Route exact path={MyEmploymentInfoPaths.development} render={() => null} />
        <Route exact component={AppraisalScreen} path={MyEmploymentInfoPaths.appraisalPattern} />
        <Redirect to={MyEmploymentInfoPaths.development} />
      </Switch>
    </>
  );
};
