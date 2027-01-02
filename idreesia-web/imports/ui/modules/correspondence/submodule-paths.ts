import { ModulePaths } from 'meteor/idreesia-common/constants';
import { CONVERSATION_STATES } from 'meteor/idreesia-common/constants/correspondence';

/** Matches only the states, to tell them from the id of a conversation. */
const STATE_PARAM = `:state(${CONVERSATION_STATES.join('|')})`;

export default class SubModulePaths {
  // *************************************************************************************
  // Conversations. One opens under all conversations, or under those in one state.
  // *************************************************************************************
  static logCallPath = `${ModulePaths.correspondence}/log-call`;
  static logLetterPath = `${ModulePaths.correspondence}/log-letter`;
  /** All conversations. */
  static conversationsPath = `${ModulePaths.correspondence}/conversations`;
  static statePath(state = STATE_PARAM) {
    return `${SubModulePaths.conversationsPath}/${state}`;
  }
  static conversationPath(conversationId: string, state?: string) {
    return `${state ? SubModulePaths.statePath(state) : SubModulePaths.conversationsPath}/${conversationId}`;
  }
  /** For getting the information from the person that was requested. */
  static fillQuestionnairesPath(conversationId: string, state?: string) {
    return `${SubModulePaths.conversationPath(conversationId, state)}/fill-questionnaires`;
  }
  /** For the router: both places a conversation opens in. */
  static conversationPaths = [STATE_PARAM, undefined].map(state =>
    SubModulePaths.conversationPath(':conversationId', state)
  );
  static fillQuestionnairesPaths = [STATE_PARAM, undefined].map(state =>
    SubModulePaths.fillQuestionnairesPath(':conversationId', state)
  );

  // *************************************************************************************
  // People
  // *************************************************************************************
  static peoplePath = `${ModulePaths.correspondence}/people`;
  static personPath(personId = ':personId') {
    return `${SubModulePaths.peoplePath}/${personId}`;
  }

  // *************************************************************************************
  // Pegham Tokens
  // *************************************************************************************
  static peghamTokensPath = `${ModulePaths.correspondence}/pegham-tokens`;

  // *************************************************************************************
  // AI Assistant
  // *************************************************************************************
  static aiAssistantPath = `${ModulePaths.correspondence}/ai-assistant`;

  // *************************************************************************************
  // Setup
  // *************************************************************************************
  static issueCategoriesPath = `${ModulePaths.correspondence}/setup/issue-categories`;
  static issueCategoryPath(categoryId = ':categoryId') {
    return `${SubModulePaths.issueCategoriesPath}/${categoryId}`;
  }
  static questionnairesPath = `${ModulePaths.correspondence}/setup/questionnaires`;
  static questionnairePath(questionnaireId = ':questionnaireId') {
    return `${SubModulePaths.questionnairesPath}/${questionnaireId}`;
  }
  static responseLibraryPath = `${ModulePaths.correspondence}/setup/response-library`;
  static newLibraryResponsePath = `${SubModulePaths.responseLibraryPath}/new`;
  static libraryResponsePath(responseId = ':responseId') {
    return `${SubModulePaths.responseLibraryPath}/${responseId}`;
  }

  // *************************************************************************************
  // Administration
  // *************************************************************************************
  static administrationPath = `${ModulePaths.correspondence}/administration`;
  static permissionsPath = `${SubModulePaths.administrationPath}/permissions`;
}
