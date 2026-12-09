import React, { type ReactNode, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { Button, Dialog, Tag } from 'antd-mobile';
import { CalendarOutline } from 'antd-mobile-icons';

import { useOnlineStatus } from '../../../hooks';
import { Page, PageEmpty, PageError, PageLoading, showError, showSuccess } from '../../../layout';
import { useParams } from '../../../router';
import { formatDate } from '../../../workspaces/meetings/format';
import { DetailFields } from '../detail-fields';
import {
  formatCalendarDate,
  formatDateRange,
  formatDays,
  leaveStatusColor,
  leaveStatusLabel,
} from '../format';
import { MOBILE_MY_LEAVE_REQUEST, MOBILE_MY_WITHDRAW_LEAVE_REQUEST } from '../gql';
import { MyEmploymentInfoPaths } from '../paths';

/** "Name, 01-02-2026", either part when the other is missing. */
const byOn = (name?: string | null, at?: string | null) =>
  [name, formatDate(at)].filter(Boolean).join(', ');

/**
 * My Employment Info → My leave → one of the employee's leave requests. While
 * it waits for a decision, the employee can withdraw it.
 */
export const LeaveRequestScreen = () => {
  const { requestId } = useParams<{ requestId: string }>();
  const online = useOnlineStatus();
  const [withdrawing, setWithdrawing] = useState(false);
  const { data, loading, error, refetch } = useQuery(MOBILE_MY_LEAVE_REQUEST, {
    variables: { _id: requestId },
    fetchPolicy: 'cache-and-network',
  });
  const [withdraw] = useMutation(MOBILE_MY_WITHDRAW_LEAVE_REQUEST, { refetchQueries: ['mobileMyLeave'] });
  const request = data?.myLeaveRequest;

  const confirmWithdraw = async () => {
    const confirmed = await Dialog.confirm({
      content: 'Withdraw this leave request? It will be cancelled.',
      confirmText: 'Withdraw',
      cancelText: 'Keep it',
    });
    if (!confirmed) return;
    setWithdrawing(true);
    try {
      await withdraw({ variables: { _id: requestId } });
      showSuccess('Leave request withdrawn.');
    } catch (withdrawError) {
      showError(withdrawError, 'Could not withdraw the leave request.');
    } finally {
      setWithdrawing(false);
    }
  };

  const footer =
    request?.status === 'submitted' ? (
      <Button block color="danger" disabled={!online} fill="outline" loading={withdrawing} onClick={confirmWithdraw}>
        Withdraw request
      </Button>
    ) : undefined;

  const page = (title: string, children: ReactNode) => (
    <Page backTo={MyEmploymentInfoPaths.leave} footer={footer} title={title}>
      {children}
    </Page>
  );

  if (!data && loading) return page('Leave request', <PageLoading />);
  if (!data && error) return page('Leave request', <PageError error={error} onRetry={() => refetch()} />);
  if (!request) {
    return page(
      'Leave request',
      <PageEmpty icon={<CalendarOutline />} title="Leave request not found" />
    );
  }

  return page(
    request.leaveTypeName || 'Leave request',
    <>
      <section className="mei-summary mei-summary-compact">
        <Tag color={leaveStatusColor(request.status)} fill="outline">
          {leaveStatusLabel(request.status)}
        </Tag>
        <h2 className="mei-name">{formatDateRange(request.fromDate, request.toDate)}</h2>
        <p className="mei-subtitle">
          {formatDays(request.days)}
          {request.halfDay ? ' (half day)' : ''}
        </p>
      </section>

      <DetailFields
        fields={[
          { label: 'Leave type', value: request.leaveTypeName },
          { label: 'From', value: formatCalendarDate(request.fromDate) },
          { label: 'To', value: formatCalendarDate(request.toDate) },
          { label: 'Days', value: formatDays(request.days) },
          { label: 'Reason', value: request.reason },
          { label: 'Entered on', value: formatDate(request.createdAt) },
          { label: 'Approved by', value: byOn(request.approvedByName, request.approvedAt) },
          { label: 'Rejected by', value: byOn(request.rejectedByName, request.rejectedAt) },
          { label: 'Rejection reason', value: request.rejectionReason },
          { label: 'Cancelled by', value: byOn(request.cancelledByName, request.cancelledAt) },
        ]}
      />
    </>
  );
};
