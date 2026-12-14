import React from 'react';
import { Switch, Route, Redirect } from 'react-router-dom';

import { default as paths } from './submodule-paths';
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
import { VisitorCardVerificationForm } from './visitor-stays';
import {
  SecurityCardsEmployeeCards,
  SecurityCardsEmployeesList,
  SecurityCardsEmployeesMeetingCards,
  SecurityCardsKarkunCards,
  SecurityCardsKarkunsList,
  SecurityCardsKarkunsMeetingCards,
} from './security-cards';
import { PermissionsPage } from './permissions';
import { AuditLogsList } from './audit-logs';
import { VisitorReport } from './visitor-report';
import { BaggageReport, ParkingReport } from './token-reports';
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

    <Route
      path={paths.visitorRegistrationListPath}
      component={VisitorRegistrationList}
    />
    <Route
      path={paths.visitorRegistrationNewFormPath}
      component={VisitorRegistrationNewForm}
    />
    <Route
      path={paths.visitorRegistrationEditFormPath()}
      component={VisitorRegistrationEditForm}
    />
    <Route path={paths.nightStayBoothPath()} component={NightStayBoothRegistration} />
    <Route path={paths.baggageBoothPath()} component={BaggageBoothRegistration} />
    <Route path={paths.parkingBoothPath()} component={ParkingBoothRegistration} />
    <Route
      path={paths.visitorCardVerificationPath}
      component={VisitorCardVerificationForm}
    />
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

    <Route path={paths.auditLogsPath} component={AuditLogsList} />

  </Switch>
);

export default Router;
