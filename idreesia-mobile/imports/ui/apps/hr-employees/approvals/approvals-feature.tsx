import React from 'react';

import { ListDetailFeature } from '../../purchasing/components/list-detail-feature';
import { HrEmployeesPaths } from '../paths';
import { ApprovalsScreen } from './approvals-screen';
import { BonusApprovalScreen } from './bonus-approval-screen';
import { DocumentApprovalScreen } from './document-approval-screen';
import { LeaveApprovalScreen } from './leave-approval-screen';
import { LoanApprovalScreen } from './loan-approval-screen';
import { WriteOffApprovalScreen } from './write-off-approval-screen';

/**
 * HR - Employees → Approvals. Each record opens under this feature's path, so
 * the approvals list (and its tab) stays alive underneath and back returns to it.
 */
export const ApprovalsFeature = () => (
  <ListDetailFeature
    basePath={HrEmployeesPaths.approvals}
    list={ApprovalsScreen}
    routes={[
      { path: HrEmployeesPaths.leaveApprovalPattern, component: LeaveApprovalScreen },
      { path: HrEmployeesPaths.loanApprovalPattern, component: LoanApprovalScreen },
      { path: HrEmployeesPaths.writeOffApprovalPattern, component: WriteOffApprovalScreen },
      { path: HrEmployeesPaths.bonusApprovalPattern, component: BonusApprovalScreen },
      { path: HrEmployeesPaths.documentApprovalPattern, component: DocumentApprovalScreen },
    ]}
  />
);
