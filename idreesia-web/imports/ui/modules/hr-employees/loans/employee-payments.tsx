import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { PlusOutlined } from '@ant-design/icons';
import { Button, Collapse, Space, Table, Tag, type CollapseProps } from 'antd';

import {
  BonusPaymentModeNames,
  BonusRunStatusNames,
  LoanStatusNames,
  LoanTypeNames,
  type BonusPaymentModeValue,
  type BonusRunStatusValue,
  type LoanStatusValue,
  type LoanTypeValue,
} from 'meteor/idreesia-common/constants/hr/payments';
import { HrEmployeesSubModulePaths as paths } from '/imports/ui/modules/hr-employees';

import {
  BONUS_RUN_STATUS_COLORS,
  formatAmount,
  formatPaymentDate,
  formatPayrollMonth,
  LOAN_STATUS_COLORS,
  usePaymentsAccess,
} from '../common/payments/payments-display';
import { BONUS_LINES_BY_PERSON_ID } from '../bonuses/gql';
import { HR_LOANS_BY_PERSON_ID, HR_PERSON_LOAN_SUMMARY } from './gql';
import LoanRequestModal from './request-modal';

interface Props {
  employeeId: string;
}

/** An employee's loans and bonuses, on the employee page. */
const EmployeePayments = ({ employeeId }: Props) => {
  const { canViewLoans, canManageLoans, canViewBonuses } = usePaymentsAccess();
  const [newOpen, setNewOpen] = useState(false);
  const { data: loansData, loading: loansLoading } = useQuery(HR_LOANS_BY_PERSON_ID, {
    variables: { personId: employeeId },
    skip: !canViewLoans,
  });
  const { data: summaryData } = useQuery(HR_PERSON_LOAN_SUMMARY, {
    variables: { personId: employeeId },
    skip: !canViewLoans,
  });
  const { data: bonusData, loading: bonusLoading } = useQuery(BONUS_LINES_BY_PERSON_ID, {
    variables: { personId: employeeId },
    skip: !canViewBonuses,
  });

  const loans = (loansData?.hrLoansByPersonId ?? []).filter(loan => !!loan?._id);
  const bonuses = (bonusData?.bonusLinesByPersonId ?? []).filter(line => !!line?._id);
  const summary = summaryData?.hrPersonLoanSummary;

  const sections: CollapseProps['items'] = [];
  if (canViewLoans) {
    sections.push({
      key: 'loans',
      label: summary?.outstanding
        ? `Loans and Salary Advances - [Owes ${formatAmount(summary.outstanding)}]`
        : 'Loans and Salary Advances',
      extra: canManageLoans ? (
        <Button
          size="small"
          icon={<PlusOutlined />}
          onClick={event => {
            event.stopPropagation();
            setNewOpen(true);
          }}
        >
          New Request
        </Button>
      ) : null,
      children: (
        <Table
          className="list-table"
          rowKey="_id"
          loading={loansLoading}
          dataSource={loans}
          bordered
          size="small"
          tableLayout="fixed"
          pagination={false}
          columns={[
            {
              title: 'Date',
              key: 'disbursedOn',
              width: 120,
              render: (_t: unknown, loan) => formatPaymentDate(loan?.disbursedOn),
            },
            {
              title: 'Type',
              key: 'loanType',
              render: (_t: unknown, loan) => (
                <Link to={paths.loanPath(loan?._id as string)}>
                  {LoanTypeNames[loan?.loanType as LoanTypeValue] ?? loan?.loanType}
                </Link>
              ),
            },
            {
              title: 'Amount',
              key: 'amount',
              width: 110,
              align: 'right' as const,
              render: (_t: unknown, loan) => formatAmount(loan?.amount),
            },
            {
              title: 'Outstanding',
              key: 'outstanding',
              width: 110,
              align: 'right' as const,
              render: (_t: unknown, loan) => formatAmount(loan?.outstanding),
            },
            {
              title: 'Monthly',
              key: 'installmentAmount',
              width: 100,
              align: 'right' as const,
              render: (_t: unknown, loan) => formatAmount(loan?.installmentAmount),
            },
            {
              title: 'Status',
              key: 'status',
              width: 120,
              render: (_t: unknown, loan) => (
                <Space size={4}>
                  <Tag color={LOAN_STATUS_COLORS[loan?.status as LoanStatusValue]}>
                    {LoanStatusNames[loan?.status as LoanStatusValue] ?? loan?.status}
                  </Tag>
                </Space>
              ),
            },
          ]}
        />
      ),
    });
  }
  if (canViewBonuses) {
    sections.push({
      key: 'bonuses',
      label: 'Bonuses',
      children: (
        <Table
          className="list-table"
          rowKey="_id"
          loading={bonusLoading}
          dataSource={bonuses}
          bordered
          size="small"
          tableLayout="fixed"
          pagination={false}
          columns={[
            {
              title: 'Bonus',
              key: 'run',
              render: (_t: unknown, line) => (
                <Link to={paths.bonusRunPath(line?.run?._id as string)}>{line?.run?.name}</Link>
              ),
            },
            {
              title: 'Month',
              key: 'month',
              width: 100,
              render: (_t: unknown, line) => formatPayrollMonth(line?.run?.month),
            },
            {
              title: 'Amount',
              key: 'amount',
              width: 110,
              align: 'right' as const,
              render: (_t: unknown, line) => formatAmount(line?.amount),
            },
            {
              title: 'Paid',
              key: 'paid',
              width: 190,
              render: (_t: unknown, line) => {
                if (line?.paidOn) {
                  return line.salaryId
                    ? `With ${formatPayrollMonth(line.run?.salaryMonth)} salary`
                    : `On ${formatPaymentDate(line.paidOn)}`;
                }
                return BonusPaymentModeNames[line?.run?.paymentMode as BonusPaymentModeValue] ?? '';
              },
            },
            {
              title: 'Status',
              key: 'status',
              width: 110,
              render: (_t: unknown, line) => (
                <Tag color={BONUS_RUN_STATUS_COLORS[line?.run?.status as BonusRunStatusValue]}>
                  {BonusRunStatusNames[line?.run?.status as BonusRunStatusValue] ?? line?.run?.status}
                </Tag>
              ),
            },
          ]}
        />
      ),
    });
  }

  return (
    <div style={{ maxWidth: 960 }}>
      <Collapse
        className="visitor-form-sections"
        defaultActiveKey={['loans', 'bonuses']}
        items={sections}
      />
      <LoanRequestModal open={newOpen} personId={employeeId} onClose={() => setNewOpen(false)} />
    </div>
  );
};

export default EmployeePayments;
