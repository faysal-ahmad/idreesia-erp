import { ModulePaths } from 'meteor/idreesia-common/constants';

export default class SubModulePaths {
  // *************************************************************************************
  // Conversations. They open under all conversations, or in the inbox being browsed.
  // *************************************************************************************
  static conversationsPath = `${ModulePaths.correspondence}/conversations`;
  static logCallPath = `${SubModulePaths.conversationsPath}/log-call`;
  static inboxPath(inboxId = ':inboxId') {
    return `${ModulePaths.correspondence}/inboxes/${inboxId}`;
  }
  static conversationPath(conversationId: string, inboxId?: string) {
    return inboxId
      ? `${SubModulePaths.inboxPath(inboxId)}/conversations/${conversationId}`
      : `${SubModulePaths.conversationsPath}/${conversationId}`;
  }
  /** For getting the information from the person that was requested. */
  static fillQuestionnairesPath(conversationId: string, inboxId?: string) {
    return `${SubModulePaths.conversationPath(conversationId, inboxId)}/fill-questionnaires`;
  }
  /** For the router: both places a conversation opens in. */
  static conversationPaths = [':inboxId', undefined].map(inboxId =>
    SubModulePaths.conversationPath(':conversationId', inboxId)
  );
  static fillQuestionnairesPaths = [':inboxId', undefined].map(inboxId =>
    SubModulePaths.fillQuestionnairesPath(':conversationId', inboxId)
  );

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

  // *************************************************************************************
  // Administration
  // *************************************************************************************
  static administrationPath = `${ModulePaths.correspondence}/administration`;
  static manageInboxesPath = `${SubModulePaths.administrationPath}/manage-inboxes`;
  static manageInboxPath(inboxId = ':inboxId') {
    return `${SubModulePaths.manageInboxesPath}/${inboxId}`;
  }
  static permissionsPath = `${SubModulePaths.administrationPath}/permissions`;
}
