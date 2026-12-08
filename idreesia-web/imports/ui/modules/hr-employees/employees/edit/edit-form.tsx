import React from 'react';
import { type RouteComponentProps } from 'react-router';
import { useQuery } from '@apollo/client/react';
import { Empty, Spin, Tabs } from 'antd';

import {
  useDynamicBreadcrumbs,
  useQueryParams,
} from 'meteor/idreesia-common/hooks/common';

import GeneralInfo from './general-info';
import AttachmentsList from './attachments-list';
import EmploymentInfo from './employment-info';
import EmploymentHistory from './employment-history';
import { EmployeeLeaves } from '/imports/ui/modules/hr-employees/leaves';
import useLeaveAccess from '/imports/ui/modules/hr-employees/leaves/use-leave-access';
import { EmployeePayments } from '/imports/ui/modules/hr-employees/loans';
import { EmployeeCompetence } from '/imports/ui/modules/hr-employees/competence';
import { useQmsAccess } from '/imports/ui/modules/hr-employees/common/qms/qms-display';
import { usePaymentsAccess } from '/imports/ui/modules/hr-employees/common/payments/payments-display';
import SalarySheets from './salary-sheets';
import { HR_EMPLOYEE_BY_ID } from '../gql';

type Props = RouteComponentProps<{ employeeId: string }>;

const TAB_GENERAL = 'general';
const TAB_ATTACHMENTS = 'attachments';
const TAB_EMPLOYMENT = 'employment';
const TAB_SALARIES = 'salaries';
const TAB_HISTORY = 'history';
const TAB_LEAVES = 'leaves';
const TAB_LOANS = 'loans';
const TAB_COMPETENCE = 'competence';

const VALID_TAB_KEYS = new Set([
  TAB_GENERAL,
  TAB_ATTACHMENTS,
  TAB_EMPLOYMENT,
  TAB_SALARIES,
  TAB_HISTORY,
  TAB_LEAVES,
  TAB_LOANS,
  TAB_COMPETENCE,
]);

const normalizeTabKey = (key: string) => {
  // Current keys, plus legacy numeric / removed-tab URLs
  if (
    key === TAB_GENERAL ||
    key === '1' ||
    key === '2' ||
    key === '3' ||
    key === '4' ||
    key === '5' ||
    key === 'wazaif' ||
    key === 'duties' ||
    key === 'attendance'
  ) {
    return TAB_GENERAL;
  }
  if (key === TAB_ATTACHMENTS || key === '6') return TAB_ATTACHMENTS;
  if (key === TAB_EMPLOYMENT || key === '7') return TAB_EMPLOYMENT;
  if (key === TAB_SALARIES || key === '8') return TAB_SALARIES;
  return VALID_TAB_KEYS.has(key) ? key : TAB_GENERAL;
};

const EditForm = ({ match, location, history }: Props) => {
  const employeeId = match.params.employeeId;
  const { canView: canViewQms } = useQmsAccess();
  const { canViewLoans, canViewBonuses, canViewSalaries } = usePaymentsAccess();
  const { canView: canViewLeaves } = useLeaveAccess();
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: ['default-active-tab'],
    paramDefaultValues: { 'default-active-tab': TAB_GENERAL },
  });

  const requestedKey = normalizeTabKey(
    String(queryParams['default-active-tab'] || TAB_GENERAL)
  );
  // Leaves, payroll and quality tabs show only with their permissions; a link
  // to a hidden tab opens General Info instead.
  const hiddenTabs = new Set([
    ...(canViewLeaves ? [] : [TAB_LEAVES]),
    ...(canViewLoans || canViewBonuses ? [] : [TAB_LOANS]),
    ...(canViewQms ? [] : [TAB_COMPETENCE]),
    ...(canViewSalaries ? [] : [TAB_SALARIES]),
  ]);
  const activeKey = hiddenTabs.has(requestedKey) ? TAB_GENERAL : requestedKey;

  const { data, loading } = useQuery(HR_EMPLOYEE_BY_ID, {
    variables: { _id: employeeId },
  });

  const employee = data?.hrEmployeeById;
  const employeeName = employee?.sharedData?.name?.trim();

  useDynamicBreadcrumbs(['HR - Employees', 'Employees', employeeName || 'Edit']);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!employee) {
    return (
      <Empty description="Employee not found" style={{ padding: '80px 0' }} />
    );
  }

  return (
    <Tabs
      activeKey={activeKey}
      onChange={key => {
        setPageParams({ 'default-active-tab': key });
      }}
      items={[
        {
          key: TAB_GENERAL,
          label: 'General Info',
          children: (
            <GeneralInfo
              history={history}
              employeeId={employeeId}
              employee={employee}
            />
          ),
        },
        {
          key: TAB_EMPLOYMENT,
          label: 'Employment Info',
          children: (
            <EmploymentInfo employeeId={employeeId} history={history} />
          ),
        },
        {
          key: TAB_HISTORY,
          label: 'History',
          children: <EmploymentHistory employeeId={employeeId} />,
        },
        ...(!hiddenTabs.has(TAB_LEAVES)
          ? [
              {
                key: TAB_LEAVES,
                label: 'Leaves',
                children: <EmployeeLeaves employeeId={employeeId} />,
              },
            ]
          : []),
        ...(!hiddenTabs.has(TAB_LOANS)
          ? [
              {
                key: TAB_LOANS,
                label: 'Loans & Bonuses',
                children: <EmployeePayments employeeId={employeeId} />,
              },
            ]
          : []),
        ...(!hiddenTabs.has(TAB_COMPETENCE)
          ? [
              {
                key: TAB_COMPETENCE,
                label: 'Quality',
                children: (
                  <EmployeeCompetence
                    employeeId={employeeId}
                    employeeName={employeeName}
                    isCurrentEmployee={!!employee.isEmployee}
                  />
                ),
              },
            ]
          : []),
        ...(!hiddenTabs.has(TAB_SALARIES)
          ? [
              {
                key: TAB_SALARIES,
                label: 'Salary Sheets',
                children: <SalarySheets employeeId={employeeId} />,
              },
            ]
          : []),
        {
          key: TAB_ATTACHMENTS,
          label: 'File Attachments',
          children: <AttachmentsList employeeId={employeeId} />,
        },
      ]}
    />
  );
};

export default EditForm;
