import React from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { NoticeBar, Tag } from 'antd-mobile';

import { useParams } from '../../../router';
import { DetailFields, DetailSummary } from '../../purchasing/components/detail-fields';
import {
  approvalStatusColor,
  approvalStatusLabel,
  formatDate,
  formatMoney,
  formatPayrollMonth,
  loanTypeLabel,
} from '../format';
import {
  MOBILE_HR_APPROVE_LOAN,
  MOBILE_HR_LOAN,
  MOBILE_HR_PERSON_LOAN_SUMMARY,
  MOBILE_HR_REJECT_LOAN,
} from '../gql';
import { useHrAccess } from '../use-hr-access';
import { APPROVAL_REFRESH, ApprovalPage } from './approval-page';

/** HR - Employees → Approvals → a loan or salary advance request. */
export const LoanApprovalScreen = () => {
  const { id } = useParams<{ id: string }>();
  const { canApproveLoans } = useHrAccess();
  const { data, loading, error, refetch } = useQuery(MOBILE_HR_LOAN, {
    variables: { _id: id },
    fetchPolicy: 'cache-and-network',
  });
  const options = { refetchQueries: [...APPROVAL_REFRESH, 'mobileHrLoan'] };
  const [approve] = useMutation(MOBILE_HR_APPROVE_LOAN, options);
  const [reject] = useMutation(MOBILE_HR_REJECT_LOAN, options);
  const loan = data?.hrLoanById;
  const isRequested = loan?.status === 'requested';
  const skipSummary = !isRequested || !loan?.personId;
  const { data: summaryData, refetch: refetchSummary } = useQuery(MOBILE_HR_PERSON_LOAN_SUMMARY, {
    variables: { personId: loan?.personId ?? '' },
    skip: skipSummary,
    fetchPolicy: 'cache-and-network',
  });
  const summary = skipSummary ? undefined : summaryData?.hrPersonLoanSummary;

  return (
    <ApprovalPage
      approveQuestion={`Approve this ${loanTypeLabel(loan?.loanType).toLowerCase() || 'loan'} of ${formatMoney(loan?.amount)}?`}
      approvedMessage="Loan approved."
      canDecide={canApproveLoans && isRequested}
      declineLabel="Reject"
      declinePlaceholder="Why is it being rejected?"
      declinedMessage="Loan rejected."
      error={error}
      found={Boolean(loan)}
      loading={loading}
      notFoundTitle="Loan not found"
      refetch={() => Promise.all([refetch(), skipSummary ? null : refetchSummary()])}
      title={loanTypeLabel(loan?.loanType) || 'Loan'}
      onApprove={() => approve({ variables: { _id: id } })}
      onDecline={rejectionReason => reject({ variables: { _id: id, rejectionReason } })}
    >
      {loan && (
        <>
          {summary?.outstanding ? (
            <NoticeBar
              color="alert"
              content={`This employee already owes ${formatMoney(summary.outstanding)} on ${summary.activeLoans} active loan(s).`}
              style={{ margin: '0 12px 10px' }}
              wrap
            />
          ) : null}
          <DetailSummary
            amount={formatMoney(loan.amount)}
            eyebrow={loanTypeLabel(loan.loanType)}
            tag={
              <Tag color={approvalStatusColor(loan.status)} fill="outline">
                {approvalStatusLabel(loan.status)}
              </Tag>
            }
            title={loan.person?.sharedData?.name}
          />
          <DetailFields
            fields={[
              { label: 'Job', value: loan.person?.employeeData?.job?.name },
              { label: 'Installment', value: formatMoney(loan.installmentAmount) },
              { label: 'First deduction', value: formatPayrollMonth(loan.startMonth) },
              { label: 'Reason', value: loan.reason },
              { label: 'Requested on', value: formatDate(loan.createdAt) },
              { label: 'Rejected because', value: loan.rejectionReason },
            ]}
          />
        </>
      )}
    </ApprovalPage>
  );
};
