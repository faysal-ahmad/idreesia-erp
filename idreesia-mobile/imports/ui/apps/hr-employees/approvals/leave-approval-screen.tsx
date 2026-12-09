import React from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { Tag } from 'antd-mobile';

import { useParams } from '../../../router';
import { DetailFields, DetailSummary } from '../../purchasing/components/detail-fields';
import {
  formatDate,
  formatDateRange,
  formatDays,
  leaveStatusColor,
  leaveStatusLabel,
} from '../format';
import { MOBILE_HR_APPROVE_LEAVE_REQUEST, MOBILE_HR_LEAVE_REQUEST, MOBILE_HR_REJECT_LEAVE_REQUEST } from '../gql';
import { useHrAccess } from '../use-hr-access';
import { APPROVAL_REFRESH, ApprovalPage } from './approval-page';

/** HR - Employees → Approvals → a leave request. */
export const LeaveApprovalScreen = () => {
  const { id } = useParams<{ id: string }>();
  const { canApproveLeaves } = useHrAccess();
  const { data, loading, error, refetch } = useQuery(MOBILE_HR_LEAVE_REQUEST, {
    variables: { _id: id },
    fetchPolicy: 'cache-and-network',
  });
  const options = { refetchQueries: [...APPROVAL_REFRESH, 'mobileHrLeaveRequest'] };
  const [approve] = useMutation(MOBILE_HR_APPROVE_LEAVE_REQUEST, options);
  const [reject] = useMutation(MOBILE_HR_REJECT_LEAVE_REQUEST, options);
  const request = data?.leaveRequestById;

  return (
    <ApprovalPage
      approveQuestion="Approve this leave request?"
      approvedMessage="Leave approved."
      canDecide={canApproveLeaves && request?.status === 'submitted'}
      declineLabel="Reject"
      declinePlaceholder="Why is it being rejected?"
      declinedMessage="Leave rejected."
      error={error}
      found={Boolean(request)}
      loading={loading}
      notFoundTitle="Leave request not found"
      refetch={() => refetch()}
      title="Leave request"
      onApprove={() => approve({ variables: { _id: id } })}
      onDecline={rejectionReason => reject({ variables: { _id: id, rejectionReason } })}
    >
      {request && (
        <>
          <DetailSummary
            amount={`${formatDays(request.days)}${request.halfDay ? ' (half day)' : ''}`}
            eyebrow={request.leaveType?.name}
            tag={
              <Tag color={leaveStatusColor(request.status)} fill="outline">
                {leaveStatusLabel(request.status)}
              </Tag>
            }
            title={request.person?.sharedData?.name}
          />
          <DetailFields
            fields={[
              { label: 'Job', value: request.person?.employeeData?.job?.name },
              { label: 'Dates', value: formatDateRange(request.fromDate, request.toDate) },
              { label: 'Reason', value: request.reason },
              { label: 'Balance', value: request.balanceWarning },
              { label: 'Checked with', value: request.confirmedWith?.sharedData?.name },
              { label: 'Checked on', value: formatDate(request.confirmedOn) },
              { label: 'Check remarks', value: request.confirmationRemarks },
              { label: 'Entered on', value: formatDate(request.createdAt) },
              { label: 'Rejected because', value: request.rejectionReason },
            ]}
          />
        </>
      )}
    </ApprovalPage>
  );
};
