import { ModulePaths } from 'meteor/idreesia-common/constants';

export default class SubModulePaths {
  // *************************************************************************************
  // Event Routes
  // *************************************************************************************
  static eventsPath = `${ModulePaths.security}/events`;
  static eventsEditFormPath(eventId = ':eventId') {
    return `${SubModulePaths.eventsPath}/${eventId}`;
  }

  static eventsKarkunPrintCardsPath(eventId = ':eventId') {
    return `${SubModulePaths.eventsPath}/${eventId}/karkun-print-cards`;
  }

  static eventsKarkunPrintListPath(eventId = ':eventId') {
    return `${SubModulePaths.eventsPath}/${eventId}/karkun-print-list`;
  }

  static eventDutiesPath = `${ModulePaths.security}/event-duties`;
  static eventDutiesEditFormPath(eventDutyId = ':eventDutyId') {
    return `${SubModulePaths.eventDutiesPath}/${eventDutyId}`;
  }

  static eventLangarDishesPath = `${ModulePaths.security}/event-langar-dishes`;
  static eventLangarDishesEditFormPath(
    eventLangarDishId = ':eventLangarDishId'
  ) {
    return `${SubModulePaths.eventLangarDishesPath}/${eventLangarDishId}`;
  }

  static eventLangarLocationsPath = `${ModulePaths.security}/event-langar-locations`;
  static eventLangarLocationsEditFormPath(
    eventLangarLocationId = ':eventLangarLocationId'
  ) {
    return `${SubModulePaths.eventLangarLocationsPath}/${eventLangarLocationId}`;
  }

  // *************************************************************************************
  // Card Verification Routes
  // *************************************************************************************
  static eventCardVerificationPath = `${ModulePaths.security}/event-card-verification`;
  static visitorCardVerificationPath = `${ModulePaths.security}/visitor-card-verification`;

  // *************************************************************************************
  // Visitor Routes
  // *************************************************************************************
  static visitorReportPath = `${ModulePaths.security}/visitor-report`;
  static baggageReportPath = `${ModulePaths.security}/baggage-report`;
  static parkingReportPath = `${ModulePaths.security}/parking-report`;
  // The report's old address, kept so bookmarks land on the Visitor Report.
  static visitorStayReportPath = `${ModulePaths.security}/visitor-stay-report`;
  static visitorRegistrationPath = `${ModulePaths.security}/visitor-registration`;
  static visitorRegistrationListPath = `${SubModulePaths.visitorRegistrationPath}/list`;
  static visitorRegistrationNewFormPath = `${SubModulePaths.visitorRegistrationPath}/new`;
  static visitorRegistrationEditFormPath(visitorId = ':visitorId') {
    return `${SubModulePaths.visitorRegistrationPath}/${visitorId}`;
  }

  // *************************************************************************************
  // Security Cards Routes
  // *************************************************************************************
  static securityCardsPath = `${ModulePaths.security}/security-cards`;
  static securityCardsKarkunsPath = `${SubModulePaths.securityCardsPath}/karkuns`;
  static securityCardsKarkunsMeetingCardsPath = `${SubModulePaths.securityCardsKarkunsPath}/meeting-cards`;
  static securityCardsKarkunsKarkunCardsPath = `${SubModulePaths.securityCardsKarkunsPath}/karkun-cards`;
  static securityCardsEmployeesPath = `${SubModulePaths.securityCardsPath}/employees`;
  static securityCardsEmployeesMeetingCardsPath = `${SubModulePaths.securityCardsEmployeesPath}/meeting-cards`;
  static securityCardsEmployeesEmployeeCardsPath = `${SubModulePaths.securityCardsEmployeesPath}/employee-cards`;

  // *************************************************************************************
  // Permissions Routes
  // *************************************************************************************
  static permissionsPath = `${ModulePaths.security}/permissions`;

  // *************************************************************************************
  // Security Server Routes
  // *************************************************************************************
  static securityServerPath = `${ModulePaths.security}/security-server`;
  static securityServerChannelsPath = `${SubModulePaths.securityServerPath}/channels`;

  static securityServerProfilesPath = `${SubModulePaths.securityServerPath}/profiles`;

  static securityServerAlertsPath = `${SubModulePaths.securityServerPath}/alerts`;

  static securityServerUsagePath = `${SubModulePaths.securityServerPath}/usage`;

  // ******************************************************************************
  // Audit Logs
  // ******************************************************************************
  static auditLogsPath = `${ModulePaths.security}/audit-logs`;
}
