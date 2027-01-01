import { ModulePaths } from 'meteor/idreesia-common/constants';
import {
  SecurityBoothTypes,
  type SecurityBoothTypeValue,
} from 'meteor/idreesia-common/constants/security';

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

  // *************************************************************************************
  // Visitor Routes
  // *************************************************************************************
  static visitorReportPath = `${ModulePaths.security}/visitor-report`;
  static baggageReportPath = `${ModulePaths.security}/baggage-report`;
  static parkingReportPath = `${ModulePaths.security}/parking-report`;
  // The report's old address, kept so bookmarks land on the Visitor Report.
  static visitorStayReportPath = `${ModulePaths.security}/visitor-stay-report`;
  // The visitor pages' old address, kept so bookmarks land on the Visitors pages.
  static visitorRegistrationPath = `${ModulePaths.security}/visitor-registration`;
  static visitorsPath = `${ModulePaths.security}/visitors`;
  static visitorsNewFormPath = `${SubModulePaths.visitorsPath}/new`;
  static visitorsEditFormPath(visitorId = ':visitorId') {
    return `${SubModulePaths.visitorsPath}/${visitorId}`;
  }

  // *************************************************************************************
  // Booth Registration Routes - one page per booth type, shared by booths of that type
  // *************************************************************************************
  static boothsPath = `${ModulePaths.security}/booths`;
  static nightStayBoothPath(boothId = ':boothId') {
    return `${SubModulePaths.boothsPath}/night-stay-card/${boothId}`;
  }

  static baggageBoothPath(boothId = ':boothId') {
    return `${SubModulePaths.boothsPath}/baggage-card/${boothId}`;
  }

  static parkingBoothPath(boothId = ':boothId') {
    return `${SubModulePaths.boothsPath}/parking-card/${boothId}`;
  }

  /** The registration page of a booth, which depends on what the booth issues. */
  static boothRegistrationPath(booth: { _id: string; boothType: SecurityBoothTypeValue | string }) {
    switch (booth.boothType) {
      case SecurityBoothTypes.BAGGAGE_CARD:
        return SubModulePaths.baggageBoothPath(booth._id);
      case SecurityBoothTypes.PARKING_CARD:
        return SubModulePaths.parkingBoothPath(booth._id);
      default:
        return SubModulePaths.nightStayBoothPath(booth._id);
    }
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
  // Security Booths Routes
  // *************************************************************************************
  static securityBoothsPath = `${ModulePaths.security}/security-booths`;
  static securityBoothsEditFormPath(securityBoothId = ':securityBoothId') {
    return `${SubModulePaths.securityBoothsPath}/${securityBoothId}`;
  }

  // *************************************************************************************
  // Security Server Routes
  // *************************************************************************************
  static securityServerPath = `${ModulePaths.security}/security-server`;
  static securityServerChannelsPath = `${SubModulePaths.securityServerPath}/channels`;

  static securityServerProfilesPath = `${SubModulePaths.securityServerPath}/profiles`;

  static securityServerAlertsPath = `${SubModulePaths.securityServerPath}/alerts`;

  static securityServerUsagePath = `${SubModulePaths.securityServerPath}/usage`;

  // ******************************************************************************
  // Incidents & Quality
  // ******************************************************************************
  static qmsDashboardPath = `${ModulePaths.security}/incidents-quality-dashboard`;

  static incidentsPath = `${ModulePaths.security}/incidents`;
  static incidentPath(incidentId = ':incidentId') {
    return `${SubModulePaths.incidentsPath}/${incidentId}`;
  }

  static eventIncidentReportPath = `${ModulePaths.security}/event-incident-report`;

  static restrictionsPath = `${ModulePaths.security}/ban-watch-list`;
  static restrictionPath(restrictionId = ':restrictionId') {
    return `${SubModulePaths.restrictionsPath}/${restrictionId}`;
  }

  static lostFoundPath = `${ModulePaths.security}/lost-found`;
  static lostFoundItemPath(itemId = ':itemId') {
    return `${SubModulePaths.lostFoundPath}/${itemId}`;
  }

  static risksPath = `${ModulePaths.security}/risk-register`;
  static riskPath(riskId = ':riskId') {
    return `${SubModulePaths.risksPath}/${riskId}`;
  }
  static riskAssessmentPath = `${ModulePaths.security}/pre-event-assessment`;

  static inspectionsPath = `${ModulePaths.security}/inspections`;
  static inspectionPath(inspectionId = ':inspectionId') {
    return `${SubModulePaths.inspectionsPath}/${inspectionId}`;
  }

  static drillsPath = `${ModulePaths.security}/drills`;
  static drillPath(drillId = ':drillId') {
    return `${SubModulePaths.drillsPath}/${drillId}`;
  }

  static incidentCategoriesPath = `${ModulePaths.security}/incident-categories`;
  static inspectionChecklistsPath = `${ModulePaths.security}/inspection-checklists`;
  static securityAreasPath = `${ModulePaths.security}/security-areas`;

  // ******************************************************************************
  // AI Assistant
  // ******************************************************************************
  static aiAssistantPath = `${ModulePaths.security}/ai-assistant`;

  // ******************************************************************************
  // Audit Logs
  // ******************************************************************************
  static auditLogsPath = `${ModulePaths.security}/audit-logs`;
}
