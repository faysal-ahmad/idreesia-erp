import { ModulePaths } from 'meteor/idreesia-common/constants';

export default class SubModulePaths {
  // *************************************************************************************
  // Inboxes and their conversations
  // *************************************************************************************
  static inboxPath(inboxId = ':inboxId') {
    return `${ModulePaths.correspondence}/inboxes/${inboxId}`;
  }
  static newConversationPath(inboxId = ':inboxId') {
    return `${SubModulePaths.inboxPath(inboxId)}/new-conversation`;
  }
  static conversationPath(inboxId = ':inboxId', conversationId = ':conversationId') {
    return `${SubModulePaths.inboxPath(inboxId)}/conversations/${conversationId}`;
  }

  // *************************************************************************************
  // Setup
  // *************************************************************************************
  static issueCategoriesPath = `${ModulePaths.correspondence}/setup/issue-categories`;
  static issueCategoryPath(categoryId = ':categoryId') {
    return `${SubModulePaths.issueCategoriesPath}/${categoryId}`;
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
