import React from 'react';

import { KeepAlive } from '../../../layout';
import { matchPath, Redirect, Route, Switch, useLocation } from '../../../router';
import { MyEmploymentInfoPaths } from '../paths';
import { DocumentScreen } from './document-screen';
import { DocumentsScreen } from './documents-screen';

/** My Employment Info → My documents. The list stays mounted under a document (KeepAlive). */
export const DocumentsFeature = () => {
  const { pathname } = useLocation();
  const onList = Boolean(matchPath(pathname, { path: MyEmploymentInfoPaths.documents, exact: true }));

  return (
    <>
      <KeepAlive active={onList}>
        <DocumentsScreen />
      </KeepAlive>
      <Switch>
        <Route exact path={MyEmploymentInfoPaths.documents} render={() => null} />
        <Route exact component={DocumentScreen} path={MyEmploymentInfoPaths.documentPattern} />
        <Redirect to={MyEmploymentInfoPaths.documents} />
      </Switch>
    </>
  );
};
