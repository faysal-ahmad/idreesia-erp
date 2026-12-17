import React from 'react';
import { Switch, Route } from 'react-router-dom';

import { default as paths } from './submodule-paths';
import {
  KarkunsNewForm,
  KarkunsEditForm,
  KarkunsList,
} from './karkuns';
import { LocationsEditForm, LocationsList } from './locations';
import { PermissionsPage } from './permissions';
import { TeamMembersList } from './team-members';
import { VisitActionItemsList } from './visit-action-items';
import { VisitPage, VisitsPage } from './visits';

const Router = () => (
  <Switch>
    <Route path={paths.karkunsNewFormPath} component={KarkunsNewForm} />
    <Route path={paths.karkunsEditFormPath()} component={KarkunsEditForm} />
    <Route path={paths.karkunsPath} component={KarkunsList} />

    <Route path={paths.visitActionItemsPath} component={VisitActionItemsList} />
    <Route path={paths.visitPath()} component={VisitPage} />
    <Route path={paths.visitsPath} component={VisitsPage} />

    <Route path={paths.locationsEditFormPath()} component={LocationsEditForm} />
    <Route path={paths.locationsPath} component={LocationsList} />
    <Route path={paths.teamMembersPath} component={TeamMembersList} />

    <Route path={paths.permissionsPath} component={PermissionsPage} />
  </Switch>
);

export default Router;
