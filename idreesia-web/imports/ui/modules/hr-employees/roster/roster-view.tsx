import React, { useImperativeHandle, useState } from 'react';
import dayjs from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import { message } from '/imports/ui/antd-feedback';

import { PersonPickerDrawer } from '/imports/ui/modules/helpers/controls';

import {
  JOB_ROSTER_DAYS,
  SET_EMPLOYEE_DAY_OVERRIDE,
  hrRosterEmployeeSource,
} from './gql';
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

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : '';

const idsOf = (ids: Array<string | null> | null | undefined) =>
  (ids ?? []).filter((id): id is string => !!id);

/** A job's roster for `dayCount` days from `startDate`. */
const RosterView = React.forwardRef<RosterViewHandle, Props>(
  ({ job, startDate, dayCount, showImages }, ref) => {
    const [addingFor, setAddingFor] = useState<string | null>(null);
    const { data, loading, refetch } = useQuery(JOB_ROSTER_DAYS, {
      variables: { jobId: job._id, startDate, dayCount },
      fetchPolicy: 'cache-and-network',
      notifyOnNetworkStatusChange: true,
    });
    const [setDayOverride] = useMutation(SET_EMPLOYEE_DAY_OVERRIDE);

    useImperativeHandle(ref, () => ({ refresh: () => refetch() }), [refetch]);

    const reportError = (error: unknown) => {
      const text = errorMessage(error);
      if (text) message.error(text, 5);
    };

    const result =
      data?.jobRosterDays?.startDate === startDate &&
      data.jobRosterDays.jobId === job._id
        ? data.jobRosterDays
        : undefined;
    const days = (result?.days ?? [])
      .filter((day): day is RosterDayCard => !!day?.date)
      .slice(0, dayCount);

    const saveOverride = (
      date: string,
      addedEmployeeIds: string[],
      absentEmployeeIds: string[]
    ) => {
      setDayOverride({
        variables: { jobId: job._id, date, addedEmployeeIds, absentEmployeeIds },
      })
        .then(() => refetch())
        .catch(reportError);
    };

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
          onAddEmployee={setAddingFor}
          onChangeOverride={saveOverride}
        />

        <PersonPickerDrawer
            title="Select an Employee"
            open={addingFor != null}
            onClose={() => setAddingFor(null)}
            source={hrRosterEmployeeSource}
            mode="single"
            addLabel="Select"
            onPick={employee => {
              const date = addingFor;
              const employeeId = employee._id;
              setAddingFor(null);
              if (!date || !employeeId) return;
              const day = days.find(item => item.date === date);
              const added = idsOf(day?.addedEmployeeIds);
              const absent = idsOf(day?.absentEmployeeIds).filter(id => id !== employeeId);
              saveOverride(
                date,
                added.includes(employeeId) ? added : [...added, employeeId],
                absent
              );
            }}
          />
      </div>
    );
  }
);

export default RosterView;
