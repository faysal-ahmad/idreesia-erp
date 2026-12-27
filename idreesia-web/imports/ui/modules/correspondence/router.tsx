import React from 'react';
import { Switch, Route } from 'react-router-dom';

import { ConversationsList, ConversationView } from './conversations';
import Home from './home';
import { IssueCategoriesList, IssueCategoryEditForm } from './issue-categories';
import { InboxEditForm, InboxesList } from './manage-inboxes';
import { NewConversationPage } from './new-conversation';
import { PermissionsPage } from './permissions';
import { default as paths } from './submodule-paths';

const Router = () => (
  <Switch>
    <Route path={paths.issueCategoryPath()} component={IssueCategoryEditForm} />
    <Route path={paths.issueCategoriesPath} component={IssueCategoriesList} />
    <Route path={paths.manageInboxPath()} component={InboxEditForm} />
    <Route path={paths.manageInboxesPath} component={InboxesList} />
    <Route path={paths.permissionsPath} component={PermissionsPage} />
    <Route path={paths.newConversationPath()} component={NewConversationPage} />
    <Route path={paths.conversationPath()} component={ConversationView} />
    <Route path={paths.inboxPath()} component={ConversationsList} />
    <Route component={Home} />
  </Switch>
);

export default Router;
