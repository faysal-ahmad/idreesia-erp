import React from 'react';
import { Switch, Route } from 'react-router-dom';

import { AiAssistantPage } from './ai-assistant';
import Home from './home';
import { IssueCategoriesList, IssueCategoryEditForm } from './issue-categories';
import { LogCallPage } from './log-call';
import { PeghamTokensList } from './pegham-tokens';
import { PeopleList, PersonPage } from './people';
import { PermissionsPage } from './permissions';
import { QuestionnaireEditForm, QuestionnairesList } from './questionnaires';
import { LibraryResponseForm, ResponseLibraryList } from './response-library';
import { default as paths } from './submodule-paths';
import { LogLetterPage } from './log-letter';
import { FillQuestionnairesPage, ConversationPage, ConversationsList } from './conversations';

const Router = () => (
  <Switch>
    <Route path={paths.issueCategoryPath()} component={IssueCategoryEditForm} />
    <Route path={paths.issueCategoriesPath} component={IssueCategoriesList} />
    <Route path={paths.questionnairePath()} component={QuestionnaireEditForm} />
    <Route path={paths.questionnairesPath} component={QuestionnairesList} />
    <Route path={paths.newLibraryResponsePath} component={LibraryResponseForm} />
    <Route path={paths.libraryResponsePath()} component={LibraryResponseForm} />
    <Route path={paths.responseLibraryPath} component={ResponseLibraryList} />
    <Route path={paths.permissionsPath} component={PermissionsPage} />
    <Route path={paths.aiAssistantPath} component={AiAssistantPage} />
    <Route path={paths.peghamTokensPath} component={PeghamTokensList} />
    <Route path={paths.personPath()} component={PersonPage} />
    <Route path={paths.peoplePath} component={PeopleList} />
    {/* Clicking Log a Call in the sidebar always starts a new one. */}
    <Route
      path={paths.logCallPath}
      render={props => <LogCallPage key={props.location.key} {...props} />}
    />
    {/* The same for Log a Letter. */}
    <Route
      path={paths.logLetterPath}
      render={props => <LogLetterPage key={props.location.key} {...props} />}
    />
    <Route
      exact
      path={[paths.conversationsPath, paths.statePath()]}
      component={ConversationsList}
    />
    <Route path={paths.fillQuestionnairesPaths} component={FillQuestionnairesPage} />
    <Route path={paths.conversationPaths} component={ConversationPage} />
    <Route component={Home} />
  </Switch>
);

export default Router;
