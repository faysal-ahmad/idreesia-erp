import React, { useRef, useState } from 'react';
import { type History } from 'history';
import { Empty } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import { todayInKarachi } from '/imports/ui/modules/hr-karkuns/duty-planning/dates';

import JobSelection, { type RosterViewMode } from './job-selection';
import RosterView, { type RosterViewHandle } from './roster-view';

interface Props {
  history: History;
  location: {
    pathname: string;
    search: string;
  };
}

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : '';

/** Job's Roster: a job's employees, day by day, with recorded attendance. */
const RosterPage = ({ history, location }: Props) => {
  useBreadcrumbs(['HR - Employees', "Job's Roster"]);
  const viewRef = useRef<RosterViewHandle>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [startDate, setStartDate] = useState(todayInKarachi);
  const [view, setView] = useState<RosterViewMode>('week');
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: ['jobId'],
  });
  const jobId = String(queryParams.jobId || '');

  const handleRefresh = (optionsRefresh: Promise<unknown>) => {
    setRefreshing(true);
    Promise.all([optionsRefresh, viewRef.current?.refresh()])
      .catch((error: unknown) => {
        const text = errorMessage(error);
        if (text) message.error(text, 5);
      })
      .finally(() => setRefreshing(false));
  };

  return (
    <JobSelection
      jobId={jobId}
      onJobIdChange={value => setPageParams({ jobId: value || null })}
      startDate={startDate}
      onStartDateChange={setStartDate}
      view={view}
      onViewChange={setView}
      refreshing={refreshing}
      onRefresh={handleRefresh}
    >
      {job =>
        job ? (
          <RosterView
            key={job._id}
            ref={viewRef}
            job={job}
            startDate={startDate}
            dayCount={view === 'days' ? 3 : 7}
            showImages={view === 'days'}
          />
        ) : (
          <Empty description="Select a job to see its roster." />
        )
      }
    </JobSelection>
  );
};

export default RosterPage;
