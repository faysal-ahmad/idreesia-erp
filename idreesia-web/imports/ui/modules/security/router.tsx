import React from 'react';
import { Switch, Route, Redirect } from 'react-router-dom';

import { default as paths } from './submodule-paths';
import { AiAssistantPage } from './ai-assistant';
import { EventCardVerificationForm } from './event-card-verification';
import { EventsEditForm, EventsList } from './events';
import {
  EventDutiesEditForm,
  EventDutiesList,
} from './setup/event-duties';
import {
  EventLangarDishesEditForm,
  EventLangarDishesList,
} from './setup/event-langar-dishes';
import {
  EventLangarLocationsEditForm,
  EventLangarLocationsList,
} from './setup/event-langar-locations';
import {
  EventKarkunsPrintCards,
  EventKarkunsPrintList,
} from './event-karkuns';
import {
  SecurityBoothsEditForm,
  SecurityBoothsList,
} from './setup/security-booths';
import {
  BaggageBoothRegistration,
  NightStayBoothRegistration,
  ParkingBoothRegistration,
} from './booth-registration';
import {
  VisitorRegistrationNewForm,
  VisitorRegistrationEditForm,
  VisitorRegistrationList,
} from './visitor-registeration';
import {
  SecurityCardsEmployeeCards,
  SecurityCardsEmployeesList,
  SecurityCardsEmployeesMeetingCards,
  SecurityCardsKarkunCards,
  SecurityCardsKarkunsList,
  SecurityCardsKarkunsMeetingCards,
} from './security-cards';
import { PermissionsPage } from './permissions';
import { IncidentsList, IncidentView } from './incidents';
import { EventIncidentReport } from './event-incident-report';
import { RestrictionsList, RestrictionView } from './restrictions';
import { LostFoundItemView, LostFoundList } from './lost-found';
import { RiskAssessment, RiskView, RisksList } from './risks';
import { InspectionChecklistsList, InspectionView, InspectionsList } from './inspections';
import { DrillView, DrillsList } from './drills';
import { SecurityQmsDashboard } from './qms-dashboard';
import { IncidentCategoriesList } from './setup/incident-categories';
import { SecurityAreasList } from './setup/security-areas';
import { AuditLogsList } from './audit-logs';
import { VisitorReport } from './visitor-report';
import { BaggageReport, ParkingReport } from './card-reports';
import {
  SecurityServerAlertsList,
  SecurityServerChannelsList,
  SecurityServerProfilesList,
  SecurityServerUsage,
} from './security-server';

const Router = () => (
  <Switch>
    <Route path={paths.eventsKarkunPrintCardsPath()} component={EventKarkunsPrintCards} />
    <Route path={paths.eventsKarkunPrintListPath()} component={EventKarkunsPrintList} />
    <Route path={paths.eventsEditFormPath()} component={EventsEditForm} />
    <Route path={paths.eventsPath} component={EventsList} />

    <Route path={paths.eventDutiesEditFormPath()} component={EventDutiesEditForm} />
    <Route path={paths.eventDutiesPath} component={EventDutiesList} />

    <Route path={paths.eventLangarDishesEditFormPath()} component={EventLangarDishesEditForm} />
    <Route path={paths.eventLangarDishesPath} component={EventLangarDishesList} />

    <Route path={paths.eventLangarLocationsEditFormPath()} component={EventLangarLocationsEditForm} />
    <Route path={paths.eventLangarLocationsPath} component={EventLangarLocationsList} />

    <Route
      path={paths.eventCardVerificationPath}
      component={EventCardVerificationForm}
    />

    <Route path={paths.visitorsNewFormPath} component={VisitorRegistrationNewForm} />
    <Route path={paths.visitorsEditFormPath()} component={VisitorRegistrationEditForm} />
    <Route path={paths.visitorsPath} component={VisitorRegistrationList} />
    <Redirect exact from={`${paths.visitorRegistrationPath}/list`} to={paths.visitorsPath} />
    <Redirect
      from={`${paths.visitorRegistrationPath}/:visitorId`}
      to={paths.visitorsEditFormPath()}
    />
    <Route path={paths.nightStayBoothPath()} component={NightStayBoothRegistration} />
    <Route path={paths.baggageBoothPath()} component={BaggageBoothRegistration} />
    <Route path={paths.parkingBoothPath()} component={ParkingBoothRegistration} />
    <Route path={paths.visitorReportPath} component={VisitorReport} />
    <Redirect from={paths.visitorStayReportPath} to={paths.visitorReportPath} />
    <Route path={paths.baggageReportPath} component={BaggageReport} />
    <Route path={paths.parkingReportPath} component={ParkingReport} />

    <Route
      path={paths.securityCardsKarkunsMeetingCardsPath}
      component={SecurityCardsKarkunsMeetingCards}
    />
    <Route
      path={paths.securityCardsKarkunsKarkunCardsPath}
      component={SecurityCardsKarkunCards}
    />
    <Route path={paths.securityCardsKarkunsPath} component={SecurityCardsKarkunsList} />
    <Route
      path={paths.securityCardsEmployeesMeetingCardsPath}
      component={SecurityCardsEmployeesMeetingCards}
    />
    <Route
      path={paths.securityCardsEmployeesEmployeeCardsPath}
      component={SecurityCardsEmployeeCards}
    />
    <Route path={paths.securityCardsEmployeesPath} component={SecurityCardsEmployeesList} />

    <Route path={paths.securityServerChannelsPath} component={SecurityServerChannelsList} />
    <Route path={paths.securityServerProfilesPath} component={SecurityServerProfilesList} />
    <Route path={paths.securityServerAlertsPath} component={SecurityServerAlertsList} />
    <Route path={paths.securityServerUsagePath} component={SecurityServerUsage} />

    <Route path={paths.permissionsPath} component={PermissionsPage} />

    <Route path={paths.securityBoothsEditFormPath()} component={SecurityBoothsEditForm} />
    <Route path={paths.securityBoothsPath} component={SecurityBoothsList} />

    <Route path={paths.qmsDashboardPath} component={SecurityQmsDashboard} />
    <Route path={paths.incidentPath()} component={IncidentView} />
    <Route path={paths.incidentsPath} component={IncidentsList} />
    <Route path={paths.eventIncidentReportPath} component={EventIncidentReport} />
    <Route path={paths.restrictionPath()} component={RestrictionView} />
    <Route path={paths.restrictionsPath} component={RestrictionsList} />
    <Route path={paths.lostFoundItemPath()} component={LostFoundItemView} />
    <Route path={paths.lostFoundPath} component={LostFoundList} />
    <Route path={paths.riskPath()} component={RiskView} />
    <Route path={paths.risksPath} component={RisksList} />
    <Route path={paths.riskAssessmentPath} component={RiskAssessment} />
    <Route path={paths.inspectionPath()} component={InspectionView} />
    <Route path={paths.inspectionsPath} component={InspectionsList} />
    <Route path={paths.inspectionChecklistsPath} component={InspectionChecklistsList} />
    <Route path={paths.drillPath()} component={DrillView} />
    <Route path={paths.drillsPath} component={DrillsList} />
    <Route path={paths.incidentCategoriesPath} component={IncidentCategoriesList} />
    <Route path={paths.securityAreasPath} component={SecurityAreasList} />

    <Route path={paths.aiAssistantPath} component={AiAssistantPage} />
    <Route path={paths.auditLogsPath} component={AuditLogsList} />

  </Switch>
);

export default Router;
