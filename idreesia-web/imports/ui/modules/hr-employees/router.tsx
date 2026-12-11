import React from 'react';
import { Switch, Route } from 'react-router-dom';

import { default as paths } from './submodule-paths';
import { JobsList } from './jobs';
import { RosterList } from './roster';
import { AttendanceReportList, AttendanceReportPrintSheet } from './attendance-report';
import { LeaveRequestView, LeavesList, LeaveTypesList } from './leaves';
import { LoansList, LoanView, LoanWriteOffsList, LoanWriteOffView } from './loans';
import {
  BonusReceiptsContainer,
  BonusRunsList,
  BonusRunView,
  BonusTypesList,
} from './bonuses';
import { BenefitTypesList } from './benefits';
import {
  EmployeeEditForm,
  EmployeesList,
  EmployeePrintView,
  EmployeesPrintView,
} from './employees';
import {
  SalarySheetsList,
  SalarySheetsSalaryReceipts,
  SalarySheetsBenefitReceipts,
} from './salary-sheets';
import { CompetenciesList, ExpiringCompetencesList, SkillsMatrix } from './competence';
import { TrainingCoursesList, TrainingSessionView, TrainingSessionsList } from './training';
import { HrDocumentRevisionContent, HrDocumentView, HrDocumentsList } from './documents';
import { InductionTemplatesList } from './induction';
import { AppraisalTemplatesList, AppraisalView, AppraisalsList } from './appraisals';
import { NcrView, NcrsList } from './ncrs';
import { AuditChecklistsList, HrAuditView, HrAuditsList } from './audits';
import { QmsDashboard } from './qms-dashboard';
import { SopFindingsList, SopRulesList } from './sop-rules';
import { AuditLogsList } from './audit-logs';
import { PermissionsPage } from './permissions';
import { AiAssistantPage } from './ai-assistant';

const Router = () => (
  <Switch>
    <Route path={paths.jobsPath} component={JobsList} />
    <Route path={paths.aiAssistantPath} component={AiAssistantPage} />
    <Route path={paths.rosterPath} component={RosterList} />
    <Route
      path={paths.attendanceReportPrintSheetPath}
      component={AttendanceReportPrintSheet}
    />
    <Route path={paths.attendanceReportPath} component={AttendanceReportList} />

    <Route path={paths.leaveTypesPath} component={LeaveTypesList} />
    <Route path={paths.leaveRequestPath()} component={LeaveRequestView} />
    <Route path={paths.leavesPath} component={LeavesList} />

    <Route path={paths.loanPath()} component={LoanView} />
    <Route path={paths.loansPath} component={LoansList} />
    <Route path={paths.loanWriteOffPath()} component={LoanWriteOffView} />
    <Route path={paths.loanWriteOffsPath} component={LoanWriteOffsList} />

    <Route path={paths.bonusTypesPath} component={BonusTypesList} />
    <Route path={paths.benefitTypesPath} component={BenefitTypesList} />
    <Route path={paths.bonusRunReceiptsPath()} component={BonusReceiptsContainer} />
    <Route path={paths.bonusRunPath()} component={BonusRunView} />
    <Route path={paths.bonusesPath} component={BonusRunsList} />

    <Route path={paths.employeesPrintListPath} component={EmployeesPrintView} />
    <Route path={paths.employeePrintPath()} component={EmployeePrintView} />
    <Route path={paths.employeeEditFormPath()} component={EmployeeEditForm} />
    <Route path={paths.employeesPath} component={EmployeesList} />

    <Route
      path={paths.salarySheetsSalaryReceiptsPath}
      component={SalarySheetsSalaryReceipts}
    />
    <Route
      path={paths.salarySheetsBenefitReceiptsPath}
      component={SalarySheetsBenefitReceipts}
    />
    <Route path={paths.salarySheetsPath} component={SalarySheetsList} />

    <Route path={paths.competenciesPath} component={CompetenciesList} />
    <Route path={paths.trainingCoursesPath} component={TrainingCoursesList} />
    <Route path={paths.skillsMatrixPath} component={SkillsMatrix} />
    <Route path={paths.expiringCompetencesPath} component={ExpiringCompetencesList} />
    <Route path={paths.trainingSessionPath()} component={TrainingSessionView} />
    <Route path={paths.trainingPath} component={TrainingSessionsList} />
    <Route path={paths.hrDocumentRevisionPath()} component={HrDocumentRevisionContent} />
    <Route path={paths.hrDocumentPath()} component={HrDocumentView} />
    <Route path={paths.hrDocumentsPath} component={HrDocumentsList} />
    <Route path={paths.inductionTemplatesPath} component={InductionTemplatesList} />
    <Route path={paths.appraisalPath()} component={AppraisalView} />
    <Route path={paths.appraisalsPath} component={AppraisalsList} />
    <Route path={paths.appraisalTemplatesPath} component={AppraisalTemplatesList} />
    <Route path={paths.qmsDashboardPath} component={QmsDashboard} />
    <Route path={paths.sopRulesPath} component={SopRulesList} />
    <Route path={paths.sopFindingsPath} component={SopFindingsList} />
    <Route path={paths.ncrPath()} component={NcrView} />
    <Route path={paths.ncrsPath} component={NcrsList} />
    <Route path={paths.hrAuditPath()} component={HrAuditView} />
    <Route path={paths.hrAuditsPath} component={HrAuditsList} />
    <Route path={paths.auditChecklistsPath} component={AuditChecklistsList} />

    <Route path={paths.auditLogsPath} component={AuditLogsList} />
    <Route path={paths.permissionsPath} component={PermissionsPage} />
  </Switch>
);

export default Router;
