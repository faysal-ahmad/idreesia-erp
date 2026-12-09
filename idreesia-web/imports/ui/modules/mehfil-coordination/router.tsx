import React from 'react';
import { Switch, Route } from 'react-router-dom';

import { default as paths } from './submodule-paths';
import {
  KarkunsNewForm,
  KarkunsEditForm,
  KarkunsList,
} from './karkuns';
import { PermissionsPage } from './permissions';

const Router = () => (
  <Switch>
    <Route path={paths.karkunsNewFormPath} component={KarkunsNewForm} />
    <Route path={paths.karkunsEditFormPath()} component={KarkunsEditForm} />
    <Route path={paths.karkunsPath} component={KarkunsList} />

    <Route path={paths.permissionsPath} component={PermissionsPage} />
  </Switch>
);

export default Router;
