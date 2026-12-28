import React from 'react';
import { Switch, Route } from 'react-router-dom';

import {
  AllConversationsList,
  ConversationsList,
  ConversationView,
  FillQuestionnairesPage,
} from './conversations';
import Home from './home';
import { IssueCategoriesList, IssueCategoryEditForm } from './issue-categories';
import { InboxEditForm, InboxesList } from './manage-inboxes';
import { AddIssueCategoryPage, NewConversationPage } from './new-conversation';
import { PermissionsPage } from './permissions';
import { QuestionnaireEditForm, QuestionnairesList } from './questionnaires';
import { default as paths } from './submodule-paths';

const Router = () => (
  <Switch>
    <Route path={paths.issueCategoryPath()} component={IssueCategoryEditForm} />
    <Route path={paths.issueCategoriesPath} component={IssueCategoriesList} />
    <Route path={paths.questionnairePath()} component={QuestionnaireEditForm} />
    <Route path={paths.questionnairesPath} component={QuestionnairesList} />
    <Route path={paths.manageInboxPath()} component={InboxEditForm} />
    <Route path={paths.manageInboxesPath} component={InboxesList} />
    <Route path={paths.permissionsPath} component={PermissionsPage} />
    <Route path={paths.newConversationPath} component={NewConversationPage} />
    <Route path={paths.addIssueCategoryPaths} component={AddIssueCategoryPage} />
    <Route path={paths.fillQuestionnairesPath()} component={FillQuestionnairesPage} />
    {/* One route, so that a conversation stays open when it is closed. */}
    <Route path={paths.conversationPaths} component={ConversationView} />
    <Route path={paths.allConversationsPath} component={AllConversationsList} />
    <Route path={paths.inboxPath()} component={ConversationsList} />
    <Route component={Home} />
  </Switch>
);

export default Router;
