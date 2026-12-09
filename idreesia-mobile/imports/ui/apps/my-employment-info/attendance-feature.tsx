import React, { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { List, PullToRefresh, Tag } from 'antd-mobile';
import { ModulePaths } from 'meteor/idreesia-common/constants';

import { Page, PageError, PageLoading } from '../../layout';
import { DateBar } from '../../workspaces/duties-attendance/date-bar';
import { addDays, formatLongDate, todayInKarachi } from '../../workspaces/duties-attendance/dates';
import { formatTime, toDate } from '../../workspaces/meetings/format';
import { formatTimings } from './format';
import { MOBILE_MY_ATTENDANCE_DAY } from './gql';

interface Day {
  date?: string | null;
  locked?: boolean | null;
  leave?: string | null;
  attendance?: string | null;
}

/** How the day went, or will go; nothing while today is still unmarked. */
const dayTag = (day: Day, today: string) => {
  if (day.leave === 'full') return <Tag color="primary" fill="outline">On leave</Tag>;
  if (day.attendance === 'present') return <Tag color="success" fill="outline">Present</Tag>;
  if (day.attendance === 'late') return <Tag color="warning" fill="outline">Late</Tag>;
  if (day.attendance === 'absent') return <Tag color="danger" fill="outline">Absent</Tag>;
  if (day.leave === 'half') return <Tag color="primary" fill="outline">Half day leave</Tag>;
  if (!day.locked) return <Tag fill="outline">Scheduled</Tag>;
  if (day.date !== today) return <Tag fill="outline">Not marked</Tag>;
  return undefined;
};

/**
 * My Employment Info → My attendance: the employee's own roster day, as the
 * attendance kiosk recorded it. Step back to see past days, or forward to see
 * the schedule. Read-only: only the kiosk records employee attendance.
 */
export const AttendanceFeature = () => {
  const today = todayInKarachi();
  const [date, setDate] = useState(today);
  const { data, loading, error, refetch } = useQuery(MOBILE_MY_ATTENDANCE_DAY, {
    variables: { date },
    fetchPolicy: 'cache-and-network',
  });
  const day = data?.myAttendanceDay;
  const checkIn = toDate(day?.checkInAt);

  let content;
  if (!data && loading) {
    content = <PageLoading />;
  } else if (!data && error) {
    content = <PageError error={error} onRetry={() => refetch()} />;
  } else {
    content = (
      <PullToRefresh onRefresh={() => refetch().then(() => undefined, () => undefined)}>
        <List mode="card">
          {!day?.onRoster ? (
            <List.Item className="workspaces-empty-item">Not on the roster on this day</List.Item>
          ) : (
            <>
              <List.Item
                className="home-item"
                description={formatTimings(day.jobStartTime, day.jobEndTime)}
                extra={dayTag(day, today)}
              >
                {day.jobName}
              </List.Item>
              {checkIn && <List.Item extra={formatTime(checkIn)}>Checked in</List.Item>}
            </>
          )}
        </List>
      </PullToRefresh>
    );
  }

  return (
    <Page backTo={ModulePaths.myEmploymentInfo} title="My attendance">
      <DateBar
        label={formatLongDate(date)}
        precision="day"
        stepLabel="day"
        value={date}
        onPick={setDate}
        onStep={direction => setDate(current => addDays(current, direction))}
      />
      {content}
    </Page>
  );
};
