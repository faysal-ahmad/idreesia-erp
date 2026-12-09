import React from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { Tag } from 'antd-mobile';
import { BonusPaymentModeNames, type BonusPaymentModeValue } from 'meteor/idreesia-common/constants/hr/payments';

import { useParams } from '../../../router';
import { DetailFields, DetailSummary } from '../../purchasing/components/detail-fields';
import { LinesCard } from '../../purchasing/components/lines-card';
import { approvalStatusColor, approvalStatusLabel, formatDate, formatMoney, formatPayrollMonth } from '../format';
import { MOBILE_HR_APPROVE_BONUS_RUN, MOBILE_HR_BONUS_RUN, MOBILE_HR_RETURN_BONUS_RUN } from '../gql';
import { useHrAccess } from '../use-hr-access';
import { APPROVAL_REFRESH, ApprovalPage } from './approval-page';

/** HR - Employees → Approvals → a submitted bonus run, with everyone in it. */
export const BonusApprovalScreen = () => {
  const { id } = useParams<{ id: string }>();
  const { canApproveBonuses } = useHrAccess();
  const { data, loading, error, refetch } = useQuery(MOBILE_HR_BONUS_RUN, {
    variables: { _id: id },
    fetchPolicy: 'cache-and-network',
  });
  const options = { refetchQueries: [...APPROVAL_REFRESH, 'mobileHrBonusRun'] };
  const [approve] = useMutation(MOBILE_HR_APPROVE_BONUS_RUN, options);
  const [returnRun] = useMutation(MOBILE_HR_RETURN_BONUS_RUN, options);
  const run = data?.bonusRunById;
  const lines = (run?.lines ?? [])
    .filter(line => line != null)
    .sort((a, b) => (a.person?.sharedData?.name ?? '').localeCompare(b.person?.sharedData?.name ?? ''));
  const paid =
    run?.paymentMode === 'with-salary'
      ? `With ${formatPayrollMonth(run.salaryMonth)} salary`
      : BonusPaymentModeNames[run?.paymentMode as BonusPaymentModeValue];

  return (
    <ApprovalPage
      approveQuestion={`Approve ${run?.employees ?? 0} bonuses totalling ${formatMoney(run?.total)}?`}
      approvedMessage="Bonus run approved."
      canDecide={canApproveBonuses && run?.status === 'submitted'}
      declineLabel="Return"
      declinePlaceholder="What needs changing?"
      declinedMessage="Bonus run returned to draft."
      error={error}
      found={Boolean(run)}
      loading={loading}
      notFoundTitle="Bonus run not found"
      refetch={() => refetch()}
      title="Bonus run"
      onApprove={() => approve({ variables: { _id: id } })}
      onDecline={returnReason => returnRun({ variables: { _id: id, returnReason } })}
    >
      {run && (
        <>
          <DetailSummary
            amount={formatMoney(run.total)}
            eyebrow={run.bonusType?.name}
            tag={
              <Tag color={approvalStatusColor(run.status)} fill="outline">
                {approvalStatusLabel(run.status)}
              </Tag>
            }
            title={run.name}
          />
          <DetailFields
            fields={[
              { label: 'Month', value: formatPayrollMonth(run.month) },
              { label: 'Paid', value: paid },
              { label: 'Employees', value: run.employees },
              { label: 'Submitted on', value: formatDate(run.submittedAt) },
              { label: 'Remarks', value: run.remarks },
            ]}
          />
          <LinesCard
            rows={lines.map(line => ({
              key: line._id ?? '',
              title: line.person?.sharedData?.name,
              detail: [line.job?.name, line.remarks].filter(Boolean).join(' · '),
              amount: formatMoney(line.amount),
            }))}
            title="Bonuses"
          />
        </>
      )}
    </ApprovalPage>
  );
};
