import React from 'react';
import { Switch, Route } from 'react-router-dom';

import Home from './home';
import { IssueCategoriesList, IssueCategoryEditForm } from './issue-categories';
import { LogCallPage } from './log-call';
import { InboxEditForm, InboxesList } from './manage-inboxes';
import { PermissionsPage } from './permissions';
import { QuestionnaireEditForm, QuestionnairesList } from './questionnaires';
import { default as paths } from './submodule-paths';
import { FillQuestionnairesPage, ConversationPage, ConversationsList } from './conversations';

const Router = () => (
  <Switch>
    <Route path={paths.issueCategoryPath()} component={IssueCategoryEditForm} />
    <Route path={paths.issueCategoriesPath} component={IssueCategoriesList} />
    <Route path={paths.questionnairePath()} component={QuestionnaireEditForm} />
    <Route path={paths.questionnairesPath} component={QuestionnairesList} />
    <Route path={paths.manageInboxPath()} component={InboxEditForm} />
    <Route path={paths.manageInboxesPath} component={InboxesList} />
    <Route path={paths.permissionsPath} component={PermissionsPage} />
    <Route path={paths.logCallPath} component={LogCallPage} />
    <Route path={paths.fillQuestionnairesPaths} component={FillQuestionnairesPage} />
    <Route path={paths.conversationPaths} component={ConversationPage} />
    <Route path={[paths.conversationsPath, paths.inboxPath()]} component={ConversationsList} />
    <Route component={Home} />
  </Switch>
);

export default Router;
