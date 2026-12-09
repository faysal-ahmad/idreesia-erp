import React, { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { List, PullToRefresh, Tag } from 'antd-mobile';
import { ModulePaths } from 'meteor/idreesia-common/constants';

import { Page, PageError, PageLoading } from '../../../layout';
import { useHistory } from '../../../router';
import { DateBar } from '../../../workspaces/duties-attendance/date-bar';
import { todayInKarachi } from '../../../workspaces/duties-attendance/dates';
import { formatMoney } from '../../purchasing/format';
import { formatPayrollMonth, loanStatusColor, loanStatusLabel, loanTypeLabel } from '../format';
import { MOBILE_MY_PAY } from '../gql';
import { MyEmploymentInfoPaths } from '../paths';

/**
 * My Employment Info → My pay: the pay in effect now, the year's salary
 * months (tap one for its breakdown) and the employee's loans. Read-only.
 */
export const PayScreen = () => {
  const history = useHistory();
  const currentYear = Number(todayInKarachi().slice(0, 4));
  const [year, setYear] = useState(currentYear);
  const { data, loading, error, refetch } = useQuery(MOBILE_MY_PAY, {
    variables: { year },
    fetchPolicy: 'cache-and-network',
  });
  const pay = data?.myPay;
  const benefits = (pay?.currentBenefits ?? []).filter(benefit => benefit != null);
  const salaries = (pay?.salaries ?? []).filter(salary => salary != null);
  const loans = (pay?.loans ?? []).filter(loan => loan != null);

  let content;
  if (!data && loading) {
    content = <PageLoading />;
  } else if (!data && error) {
    content = <PageError error={error} onRetry={() => refetch()} />;
  } else {
    content = (
      <PullToRefresh onRefresh={() => refetch().then(() => undefined, () => undefined)}>
        <List className="mei-list" header="Current pay" mode="card">
          <List.Item extra={formatMoney(pay?.currentSalary ?? 0)}>Salary</List.Item>
          {benefits.map(benefit => (
            <List.Item
              key={benefit.name}
              description={benefit.paidSeparately ? 'Paid separately' : undefined}
              extra={formatMoney(benefit.amount)}
            >
              {benefit.name}
            </List.Item>
          ))}
        </List>

        <List className="mei-list" header={`Salaries in ${year}`} mode="card">
          {salaries.length === 0 ? (
            <List.Item className="workspaces-empty-item">No salaries in {year}</List.Item>
          ) : (
            salaries.map(salary => (
              <List.Item
                key={salary._id}
                arrowIcon
                description={salary.isCurrentMonth ? 'This month: may still change' : salary.jobName}
                extra={formatMoney(salary.netPayment)}
                onClick={() => salary._id && history.push(MyEmploymentInfoPaths.salary(salary._id))}
              >
                {formatPayrollMonth(salary.month)}
              </List.Item>
            ))
          )}
        </List>

        {loans.length > 0 && (
          <List className="mei-list" header="Loans" mode="card">
            <List.Item extra={formatMoney(pay?.loanOutstanding ?? 0)}>Total owed</List.Item>
            {loans.map(loan => (
              <List.Item
                key={loan._id}
                description={[
                  `${formatMoney(loan.installmentAmount)} a month`,
                  loan.startMonth ? `from ${formatPayrollMonth(loan.startMonth)}` : null,
                  loan.status === 'active' ? `${formatMoney(loan.outstanding)} owed` : null,
                  loan.rejectionReason,
                ]
                  .filter(Boolean)
                  .join(' · ')}
                extra={
                  <Tag color={loanStatusColor(loan.status)} fill="outline">
                    {loanStatusLabel(loan.status)}
                  </Tag>
                }
              >
                {`${loanTypeLabel(loan.loanType)} of ${formatMoney(loan.amount)}`}
              </List.Item>
            ))}
          </List>
        )}
      </PullToRefresh>
    );
  }

  return (
    <Page backTo={ModulePaths.myEmploymentInfo} title="My pay">
      <DateBar
        disableNext={year >= currentYear}
        label={String(year)}
        precision="year"
        stepLabel="year"
        value={`${year}-01-01`}
        onPick={date => setYear(Number(date.slice(0, 4)))}
        onStep={direction => setYear(current => current + direction)}
      />
      {content}
    </Page>
  );
};
