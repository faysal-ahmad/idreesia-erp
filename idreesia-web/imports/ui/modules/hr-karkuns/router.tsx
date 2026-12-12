import React from 'react';
import { Switch, Route } from 'react-router-dom';

import { default as paths } from './submodule-paths';
import { MSDutiesList } from './ms-duties';
import { TeamsList } from './teams';
import {
  KarkunsNewForm,
  KarkunsEditForm,
  KarkunsList,
  KarkunPrintView,
  KarkunsPrintView,
} from './karkuns';
import {
  AttendanceReportList,
  AttendanceReportPrintSheet,
} from './attendance-report';
import { AuditLogsList } from './audit-logs';
import { PermissionsPage } from './permissions';
import { DutyRosterList } from './duty-planning';
import {
  KarkunCompetenciesList,
  KarkunExpiringCompetencesList,
  KarkunSkillsMatrix,
} from './competence';
import {
  KarkunTrainingCoursesList,
  KarkunTrainingSessionView,
  KarkunTrainingSessionsList,
} from './training';
import { KarkunDocumentRevisionContent, KarkunDocumentView, KarkunDocumentsList } from './documents';
import { KarkunInductionTemplatesList } from './induction';
import { KarkunNcrView, KarkunNcrsList } from './ncrs';
import { KarkunAuditChecklistsList, KarkunAuditView, KarkunAuditsList } from './audits';
import { KarkunQmsDashboard } from './qms-dashboard';
import { KarkunSopFindingsList, KarkunSopRulesList } from './sop-rules';
import { AiAssistantPage } from './ai-assistant';

const Router = () => (
  <Switch>
    <Route path={paths.aiAssistantPath} component={AiAssistantPage} />
    <Route path={paths.msDutiesPath} component={MSDutiesList} />
    <Route path={paths.teamsPath} component={TeamsList} />
    <Route path={paths.competenciesPath} component={KarkunCompetenciesList} />
    <Route path={paths.trainingCoursesPath} component={KarkunTrainingCoursesList} />
    <Route path={paths.inductionTemplatesPath} component={KarkunInductionTemplatesList} />
    <Route path={paths.auditChecklistsPath} component={KarkunAuditChecklistsList} />

    <Route path={paths.karkunsNewFormPath} component={KarkunsNewForm} />
    <Route path={paths.karkunsPrintListPath} component={KarkunsPrintView} />
    <Route path={paths.karkunsPrintPath()} component={KarkunPrintView} />
    <Route path={paths.karkunsEditFormPath()} component={KarkunsEditForm} />
    <Route path={paths.karkunsPath} component={KarkunsList} />

    <Route path={paths.attendanceReportPrintSheetPath} component={AttendanceReportPrintSheet} />
    <Route path={paths.dutyRosterPath} component={DutyRosterList} />
    <Route path={paths.attendanceReportPath} component={AttendanceReportList} />

    <Route path={paths.skillsMatrixPath} component={KarkunSkillsMatrix} />
    <Route path={paths.expiringCompetencesPath} component={KarkunExpiringCompetencesList} />
    <Route path={paths.trainingSessionPath()} component={KarkunTrainingSessionView} />
    <Route path={paths.trainingPath} component={KarkunTrainingSessionsList} />
    <Route path={paths.documentRevisionPath()} component={KarkunDocumentRevisionContent} />
    <Route path={paths.documentPath()} component={KarkunDocumentView} />
    <Route path={paths.documentsPath} component={KarkunDocumentsList} />
    <Route path={paths.qmsDashboardPath} component={KarkunQmsDashboard} />
    <Route path={paths.ncrPath()} component={KarkunNcrView} />
    <Route path={paths.ncrsPath} component={KarkunNcrsList} />
    <Route path={paths.auditPath()} component={KarkunAuditView} />
    <Route path={paths.auditsPath} component={KarkunAuditsList} />
    <Route path={paths.sopRulesPath} component={KarkunSopRulesList} />
    <Route path={paths.sopFindingsPath} component={KarkunSopFindingsList} />

    <Route path={paths.auditLogsPath} component={AuditLogsList} />
    <Route path={paths.permissionsPath} component={PermissionsPage} />
  </Switch>
);

export default Router;
