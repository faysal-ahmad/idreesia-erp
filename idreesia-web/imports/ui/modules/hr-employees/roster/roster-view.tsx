import React, { useImperativeHandle } from 'react';
import dayjs from 'dayjs';
import { useQuery } from '@apollo/client/react';

import { JOB_ROSTER_DAYS } from './gql';
import type { SelectedJob } from './job-selection';
import RosterBoard, { type RosterDayCard } from './roster-board';

export interface RosterViewHandle {
  refresh: () => Promise<unknown>;
}

interface Props {
  job: SelectedJob;
  startDate: string;
  dayCount: number;
  showImages: boolean;
}

/** A job's roster for `dayCount` days from `startDate`. */
const RosterView = React.forwardRef<RosterViewHandle, Props>(
  ({ job, startDate, dayCount, showImages }, ref) => {
    const { data, loading, refetch } = useQuery(JOB_ROSTER_DAYS, {
      variables: { jobId: job._id, startDate, dayCount },
      fetchPolicy: 'cache-and-network',
      notifyOnNetworkStatusChange: true,
    });

    useImperativeHandle(ref, () => ({ refresh: () => refetch() }), [refetch]);

    const result =
      data?.jobRosterDays?.startDate === startDate &&
      data.jobRosterDays.jobId === job._id
        ? data.jobRosterDays
        : undefined;
    const days = (result?.days ?? [])
      .filter((day): day is RosterDayCard => !!day?.date)
      .slice(0, dayCount);

    return (
      <div className="duty-roster-page">
        <h3 className="duty-roster-range">
          {dayjs(startDate).format('DD MMM, YYYY')} –{' '}
          {dayjs(startDate).add(dayCount - 1, 'day').format('DD MMM, YYYY')}
        </h3>
        <RosterBoard
          columns={dayCount}
          showImages={showImages}
          loading={loading && !result}
          days={days}
        />
      </div>
    );
  }
);

export default RosterView;
