import { ModulePaths } from 'meteor/idreesia-common/constants';

export default class SubModulePaths {
  // *************************************************************************************
  // Conversations. They open under all conversations, or in the inbox being browsed.
  // *************************************************************************************
  static allConversationsPath = `${ModulePaths.correspondence}/conversations`;
  static newConversationPath = `${SubModulePaths.allConversationsPath}/new-conversation`;
  static inboxPath(inboxId = ':inboxId') {
    return `${ModulePaths.correspondence}/inboxes/${inboxId}`;
  }
  static conversationPath(conversationId: string, inboxId?: string) {
    return inboxId
      ? `${SubModulePaths.inboxPath(inboxId)}/conversations/${conversationId}`
      : `${SubModulePaths.allConversationsPath}/${conversationId}`;
  }
  /** A conversation, opened on one of its threads. */
  static threadPath(conversationId: string, threadId: string, inboxId?: string) {
    return `${SubModulePaths.conversationPath(conversationId, inboxId)}?default-active-tab=${threadId}`;
  }
  static addIssueCategoryPath(conversationId: string, inboxId?: string) {
    return `${SubModulePaths.conversationPath(conversationId, inboxId)}/add-issue-category`;
  }
  /** For the inbox that was asked to get information from the person. */
  static fillQuestionnairesPath(
    inboxId = ':inboxId',
    conversationId = ':conversationId',
    threadId = ':threadId'
  ) {
    return `${SubModulePaths.conversationPath(conversationId, inboxId)}/fill-questionnaires/${threadId}`;
  }
  /** For the router: both places a conversation opens in. */
  static conversationPaths = [':inboxId', undefined].map(inboxId =>
    SubModulePaths.conversationPath(':conversationId', inboxId)
  );
  static addIssueCategoryPaths = [':inboxId', undefined].map(inboxId =>
    SubModulePaths.addIssueCategoryPath(':conversationId', inboxId)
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
