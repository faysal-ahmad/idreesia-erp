import React, { type ReactNode } from 'react';
import { useQuery } from '@apollo/client/react';
import { FileOutline } from 'antd-mobile-icons';

import { Page, PageEmpty, PageError, PageLoading } from '../../../layout';
import { useParams } from '../../../router';
import { formatMoney } from '../../purchasing/format';
import { DetailFields, type Field } from '../detail-fields';
import { formatPayrollMonth } from '../format';
import { MOBILE_MY_SALARY } from '../gql';
import { MyEmploymentInfoPaths } from '../paths';

/** A money row, left out when the amount is zero (unless `always`). */
const money = (label: string, value?: number | null, always = false): Field => ({
  label,
  value: always || value ? formatMoney(value ?? 0) : null,
});

/** My Employment Info → My pay → one month's salary, line by line. */
export const SalaryScreen = () => {
  const { salaryId } = useParams<{ salaryId: string }>();
  const { data, loading, error, refetch } = useQuery(MOBILE_MY_SALARY, {
    variables: { _id: salaryId },
    fetchPolicy: 'cache-and-network',
  });
  const salary = data?.mySalary;

  const page = (title: string, children: ReactNode) => (
    <Page backTo={MyEmploymentInfoPaths.pay} title={title}>
      {children}
    </Page>
  );

  if (!data && loading) return page('Salary', <PageLoading />);
  if (!data && error) return page('Salary', <PageError error={error} onRetry={() => refetch()} />);
  if (!salary) return page('Salary', <PageEmpty icon={<FileOutline />} title="Salary not found" />);

  const benefits = (salary.benefits ?? []).filter(benefit => benefit != null);
  const bonuses = (salary.bonuses ?? []).filter(bonus => bonus != null);
  const hasLoan = Boolean(salary.openingLoan || salary.newLoan || salary.closingLoan);

  return page(
    formatPayrollMonth(salary.month),
    <>
      <section className="mei-summary mei-summary-compact">
        <h2 className="mei-name">{formatMoney(salary.netPayment ?? 0)}</h2>
        <p className="mei-subtitle">
          {salary.isCurrentMonth ? 'Net payment so far: this month may still change' : 'Net payment'}
        </p>
      </section>

      <DetailFields
        fields={[
          { label: 'Job', value: salary.jobName },
          money('Salary', salary.salary, true),
          ...benefits.map(benefit =>
            money(benefit.paidSeparately ? `${benefit.name} (paid separately)` : benefit.name ?? '', benefit.amount)
          ),
          ...bonuses.map(bonus => money(bonus.name ?? 'Bonus', bonus.amount)),
          money('Arrears', salary.arrears),
          money('Loan deduction', salary.loanDeduction),
          money('Other deduction', salary.otherDeduction),
          money('Net payment', salary.netPayment, true),
          ...(hasLoan
            ? [
                money('Loan at start', salary.openingLoan, true),
                money('New loan', salary.newLoan),
                money('Loan at end', salary.closingLoan, true),
              ]
            : []),
        ]}
      />
    </>
  );
};
