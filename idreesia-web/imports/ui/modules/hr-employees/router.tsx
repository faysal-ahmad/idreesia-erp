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
import { AuditLogsList } from './audit-logs';
import { PermissionsPage } from './permissions';

const Router = () => (
  <Switch>
    <Route path={paths.jobsPath} component={JobsList} />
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

    <Route path={paths.auditLogsPath} component={AuditLogsList} />
    <Route path={paths.permissionsPath} component={PermissionsPage} />
  </Switch>
);

export default Router;
