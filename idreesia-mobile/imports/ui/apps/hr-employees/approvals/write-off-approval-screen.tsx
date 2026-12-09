import React from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { Tag } from 'antd-mobile';

import { useParams } from '../../../router';
import { DetailFields, DetailSummary } from '../../purchasing/components/detail-fields';
import { approvalStatusColor, approvalStatusLabel, formatDate, formatMoney, loanTypeLabel } from '../format';
import { MOBILE_HR_APPROVE_WRITE_OFF, MOBILE_HR_REJECT_WRITE_OFF, MOBILE_HR_WRITE_OFF } from '../gql';
import { useHrAccess } from '../use-hr-access';
import { APPROVAL_REFRESH, ApprovalPage } from './approval-page';

/** HR - Employees → Approvals → a request to write off what is owed on a loan. */
export const WriteOffApprovalScreen = () => {
  const { id } = useParams<{ id: string }>();
  const { canApproveWriteOffs } = useHrAccess();
  const { data, loading, error, refetch } = useQuery(MOBILE_HR_WRITE_OFF, {
    variables: { _id: id },
    fetchPolicy: 'cache-and-network',
  });
  const options = { refetchQueries: [...APPROVAL_REFRESH, 'mobileHrWriteOff'] };
  const [approve] = useMutation(MOBILE_HR_APPROVE_WRITE_OFF, options);
  const [reject] = useMutation(MOBILE_HR_REJECT_WRITE_OFF, options);
  const writeOff = data?.hrLoanWriteOffById;

  return (
    <ApprovalPage
      approveQuestion={`Write off ${formatMoney(writeOff?.amount)}?`}
      approvedMessage="Write-off approved."
      canDecide={canApproveWriteOffs && writeOff?.status === 'requested'}
      declineLabel="Reject"
      declinePlaceholder="Why is it being rejected?"
      declinedMessage="Write-off rejected."
      error={error}
      found={Boolean(writeOff)}
      loading={loading}
      notFoundTitle="Write-off not found"
      refetch={() => refetch()}
      title="Write-off"
      onApprove={() => approve({ variables: { _id: id } })}
      onDecline={rejectionReason => reject({ variables: { _id: id, rejectionReason } })}
    >
      {writeOff && (
        <>
          <DetailSummary
            amount={formatMoney(writeOff.amount)}
            eyebrow={`${loanTypeLabel(writeOff.loan?.loanType)} write-off`}
            tag={
              <Tag color={approvalStatusColor(writeOff.status)} fill="outline">
                {approvalStatusLabel(writeOff.status)}
              </Tag>
            }
            title={writeOff.person?.sharedData?.name}
          />
          <DetailFields
            fields={[
              { label: 'Job', value: writeOff.person?.employeeData?.job?.name },
              { label: 'Loan amount', value: formatMoney(writeOff.loan?.amount) },
              { label: 'Still owed', value: formatMoney(writeOff.loan?.outstanding) },
              { label: 'Reason', value: writeOff.reason },
              { label: 'Requested on', value: formatDate(writeOff.createdAt) },
              { label: 'Rejected because', value: writeOff.rejectionReason },
            ]}
          />
        </>
      )}
    </ApprovalPage>
  );
};
