import React from 'react';
import { useQuery } from '@apollo/client/react';
import { Alert } from 'antd';

import { formatAmount } from '../common/payments/payments-display';
import { HR_PERSON_LOAN_SUMMARY } from './gql';

interface Props {
  personId: string;
}

/** Warns that an employee already owes money on active loans. */
const OutstandingLoansAlert = ({ personId }: Props) => {
  const { data } = useQuery(HR_PERSON_LOAN_SUMMARY, {
    variables: { personId },
    fetchPolicy: 'network-only',
  });
  const summary = data?.hrPersonLoanSummary;
  if (!summary?.outstanding) return null;

  return (
    <Alert
      type="warning"
      showIcon
      style={{ marginBottom: 16 }}
      message={`This employee already owes ${formatAmount(summary.outstanding)} on ${summary.activeLoans} active loan(s).`}
    />
  );
};

export default OutstandingLoansAlert;
