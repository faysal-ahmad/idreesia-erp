import React, { useRef, useState } from 'react';
import { type History } from 'history';
import { Empty } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';

import { todayInKarachi } from './dates';
import PlanSelection from './plan-selection';
import DutyRosterView, { type DutyRosterViewHandle } from './roster-view';

interface Props {
  history: History;
  location: {
    pathname: string;
    search: string;
  };
}

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : '';

/**
 * Duty Roster: who is on duty at a duty location, shift by shift and day by
 * day, with the attendance the kiosk recorded.
 */
const DutyRosterPage = ({ history, location }: Props) => {
  useBreadcrumbs(['HR - Karkuns', 'Duty Roster']);
  const viewRef = useRef<DutyRosterViewHandle>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [startDate, setStartDate] = useState(todayInKarachi);
  const [view, setView] = useState<'days' | 'week'>('week');
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: ['locationId'],
  });
  const locationId = String(queryParams.locationId || '');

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
    <PlanSelection
      locationId={locationId}
      onLocationIdChange={value => setPageParams({ locationId: value || null })}
      daysStart={startDate}
      onDaysStartChange={setStartDate}
      view={view}
      onViewChange={setView}
      refreshing={refreshing}
      onRefresh={handleRefresh}
    >
      {selected =>
        selected ? (
          <DutyRosterView
            key={`${selected.duty._id}:${selected.location._id}`}
            ref={viewRef}
            duty={selected.duty}
            location={selected.location}
            startDate={startDate}
            dayCount={view === 'days' ? 3 : 7}
            showImages={view === 'days'}
          />
        ) : (
          <Empty description="Select a duty location to see its roster." />
        )
      }
    </PlanSelection>
  );
};

export default DutyRosterPage;
