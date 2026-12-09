import React, { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { Button, List, PullToRefresh, Tag } from 'antd-mobile';
import { ModulePaths } from 'meteor/idreesia-common/constants';

import { useOnlineStatus } from '../../../hooks';
import { Page, PageError, PageLoading } from '../../../layout';
import { useHistory } from '../../../router';
import { DateBar } from '../../../workspaces/duties-attendance/date-bar';
import { todayInKarachi } from '../../../workspaces/duties-attendance/dates';
import { formatDateRange, formatDays, leaveStatusColor, leaveStatusLabel } from '../format';
import { MOBILE_MY_LEAVE } from '../gql';
import { MyEmploymentInfoPaths } from '../paths';

interface Balance {
  entitlement?: number | null;
  carriedForward?: number | null;
  adjustments?: number | null;
  used?: number | null;
  pending?: number | null;
}

/** "Entitled 10 · Carried 2 · Adjusted 1 · Used 3 · Pending 1", leaving out zeros. */
const describeBalance = (balance: Balance) =>
  [
    `Entitled ${balance.entitlement ?? 0}`,
    balance.carriedForward ? `Carried ${balance.carriedForward}` : null,
    balance.adjustments ? `Adjusted ${balance.adjustments}` : null,
    `Used ${balance.used ?? 0}`,
    balance.pending ? `Pending ${balance.pending}` : null,
  ]
    .filter(Boolean)
    .join(' · ');

/** "+1.5 days" / "-1 day". */
const formatAdjustment = (days?: number | null) => {
  const value = Number(days ?? 0);
  return `${value > 0 ? '+' : ''}${formatDays(value)}`;
};

/**
 * My Employment Info → My leave: for one year, the balance of each leave
 * type, the employee's leave requests (tap one for its details) and HR's
 * adjustments. The employee applies for leave from here; HR can also enter
 * requests for them.
 */
export const LeaveScreen = () => {
  const history = useHistory();
  const online = useOnlineStatus();
  const currentYear = Number(todayInKarachi().slice(0, 4));
  const [year, setYear] = useState(currentYear);
  const { data, loading, error, refetch } = useQuery(MOBILE_MY_LEAVE, {
    variables: { year },
    fetchPolicy: 'cache-and-network',
  });
  const leave = data?.myLeave;
  const balances = (leave?.balances ?? []).filter(balance => balance != null);
  const requests = (leave?.requests ?? []).filter(request => request != null);
  const adjustments = (leave?.adjustments ?? []).filter(adjustment => adjustment != null);

  let content;
  if (!data && loading) {
    content = <PageLoading />;
  } else if (!data && error) {
    content = <PageError error={error} onRetry={() => refetch()} />;
  } else {
    content = (
      <PullToRefresh onRefresh={() => refetch().then(() => undefined, () => undefined)}>
        <List className="mei-list" header="Balance" mode="card">
          {balances.length === 0 ? (
            <List.Item className="workspaces-empty-item">No leave types</List.Item>
          ) : (
            balances.map(balance => (
              <List.Item
                key={balance.leaveTypeId}
                description={describeBalance(balance)}
                extra={`${balance.remaining ?? 0} left`}
              >
                {balance.leaveTypeName}
              </List.Item>
            ))
          )}
        </List>

        <List className="mei-list" header="Leave requests" mode="card">
          {requests.length === 0 ? (
            <List.Item className="workspaces-empty-item">No leave requests in {year}</List.Item>
          ) : (
            requests.map(request => (
              <List.Item
                key={request._id}
                arrowIcon
                description={`${formatDateRange(request.fromDate, request.toDate)} · ${formatDays(request.days)}`}
                extra={
                  <Tag color={leaveStatusColor(request.status)} fill="outline">
                    {leaveStatusLabel(request.status)}
                  </Tag>
                }
                onClick={() => request._id && history.push(MyEmploymentInfoPaths.leaveRequest(request._id))}
              >
                {request.leaveTypeName}
              </List.Item>
            ))
          )}
        </List>

        {adjustments.length > 0 && (
          <List className="mei-list" header="Adjustments by HR" mode="card">
            {adjustments.map(adjustment => (
              <List.Item
                key={adjustment._id}
                description={adjustment.reason}
                extra={formatAdjustment(adjustment.days)}
              >
                {adjustment.leaveTypeName}
              </List.Item>
            ))}
          </List>
        )}
      </PullToRefresh>
    );
  }

  return (
    <Page
      backTo={ModulePaths.myEmploymentInfo}
      footer={
        <Button block color="primary" disabled={!online} onClick={() => history.push(MyEmploymentInfoPaths.leaveApply)}>
          Apply for leave
        </Button>
      }
      title="My leave"
    >
      <DateBar
        disableNext={year > currentYear}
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
