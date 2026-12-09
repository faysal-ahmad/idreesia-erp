import { ModulePaths } from 'meteor/idreesia-common/constants';

const base = ModulePaths.hrEmployees;
const approvals = `${base}/approvals`;
const employees = `${base}/employees`;

/** The Approvals tabs; the Home tab opens one with `?tab=`. */
export const HrApprovalTabs = {
  leave: 'leave',
  loans: 'loans',
  writeOffs: 'write-offs',
  bonuses: 'bonuses',
  documents: 'documents',
} as const;

export const HrEmployeesPaths = {
  approvals,
  approvalsTab: (tab: string) => `${approvals}?tab=${tab}`,
  /** The Documents tab, narrowed to one document category. */
  approvalsDocuments: (category: string) =>
    `${approvals}?tab=${HrApprovalTabs.documents}&category=${category}`,
  leaveApprovalPattern: `${approvals}/leave/:id`,
  leaveApproval: (id: string) => `${approvals}/leave/${id}`,
  loanApprovalPattern: `${approvals}/loans/:id`,
  loanApproval: (id: string) => `${approvals}/loans/${id}`,
  writeOffApprovalPattern: `${approvals}/write-offs/:id`,
  writeOffApproval: (id: string) => `${approvals}/write-offs/${id}`,
  bonusApprovalPattern: `${approvals}/bonuses/:id`,
  bonusApproval: (id: string) => `${approvals}/bonuses/${id}`,
  documentApprovalPattern: `${approvals}/documents/:id`,
  documentApproval: (id: string) => `${approvals}/documents/${id}`,

  employees,
  employeePattern: `${employees}/:id`,
  employee: (id: string) => `${employees}/${id}`,
};
