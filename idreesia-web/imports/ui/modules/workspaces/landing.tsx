import React from 'react';
import { Redirect, useParams } from 'react-router-dom';
import { Empty, Flex, Spin } from 'antd';

import { useMyDutiesAttendanceLocations } from './duties-attendance';
import { useMyCommittees } from './hooks/use-my-committees';
import { default as paths, NO_LOCATION_SEGMENT } from './submodule-paths';

// Shown when no workspace page is open. A location with a committee opens the
// dashboard of its first one (in the sidebar's order) that has any features.
const Landing = () => {
  const { locationId } = useParams<{ locationId?: string }>();
  const { committees, loading: committeesLoading } = useMyCommittees();
  const { locations, loading: locationsLoading } =
    useMyDutiesAttendanceLocations();
  const loading = committeesLoading || locationsLoading;
  const hasWorkspaces =
    committees.length > 0 || locations.some(location => location.hasWorkspace);

  const defaultCommittee = locationId
    ? committees.find(
        committee =>
          (committee.locationId ?? NO_LOCATION_SEGMENT) === locationId &&
          !!committee.features?.length
      )
    : undefined;
  if (locationId && defaultCommittee?._id) {
    return (
      <Redirect
        to={paths.committeeDashboardPath(locationId, defaultCommittee._id)}
      />
    );
  }

  return (
    <Flex justify="center" align="center" style={{ minHeight: 240 }}>
      {loading ? (
        <Spin />
      ) : (
        <Empty
          description={
            hasWorkspaces
              ? 'Select a workspace from the sidebar.'
              : 'You are not a member of any committee or workspace.'
          }
        />
      )}
    </Flex>
  );
};

export default Landing;
