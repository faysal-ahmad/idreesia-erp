import React from 'react';
import { CheckCircleOutline, TeamOutline, UserSetOutline } from 'antd-mobile-icons';
import { ModuleNames, ModulePaths, Permissions } from 'meteor/idreesia-common/constants';

import type { ModuleDefinition } from '../types';
import { ApprovalsFeature } from './approvals/approvals-feature';
import { EmployeesFeature } from './employees/employees-feature';
import { HrEmployeesPaths } from './paths';

const P = Permissions;

/** HR - Employees for HR staff and approvers: decisions on the go, and looking people up. */
export const HrEmployeesModule: ModuleDefinition = {
  name: ModuleNames.hrEmployees,
  description: 'Approvals and the employee directory',
  icon: <UserSetOutline />,
  path: ModulePaths.hrEmployees,
  features: [
    {
      key: 'approvals',
      title: 'Approvals',
      description: 'Leave, loans, bonuses and documents waiting for your decision',
      icon: <CheckCircleOutline />,
      path: HrEmployeesPaths.approvals,
      permissions: [
        P.HR_APPROVE_LEAVES,
        P.HR_APPROVE_LOANS,
        P.HR_APPROVE_LOAN_WRITE_OFFS,
        P.HR_APPROVE_BONUSES,
        P.HR_APPROVE_DOCUMENTS,
      ],
      component: ApprovalsFeature,
    },
    {
      key: 'employees',
      title: 'Employees',
      description: 'Look up current employees',
      icon: <TeamOutline />,
      path: HrEmployeesPaths.employees,
      permissions: [P.HR_VIEW_EMPLOYEES, P.HR_MANAGE_EMPLOYEES],
      component: EmployeesFeature,
    },
  ],
};
