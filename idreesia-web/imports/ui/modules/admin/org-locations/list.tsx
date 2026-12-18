import React, { useMemo } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';

import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import { AdminSubModulePaths as paths } from '/imports/ui/modules/admin';

import { ALL_ORG_LOCATIONS, CREATE_ORG_LOCATION, UPDATE_ORG_LOCATION } from './gql';
import { toLocationRecords } from './helpers';
import LocationsTree from './locations-tree';

const List = () => {
  useBreadcrumbs(['Admin', 'Organization Locations']);
  const { data, loading, refetch } = useQuery(ALL_ORG_LOCATIONS);
  const [updateOrgLocation] = useMutation(UPDATE_ORG_LOCATION, {
    refetchQueries: ['allOrgLocations'],
  });
  const [createOrgLocation] = useMutation(CREATE_ORG_LOCATION, {
    refetchQueries: ['allOrgLocations'],
  });

  const locations = useMemo(
    () => toLocationRecords(data?.allOrgLocations),
    [data]
  );

  return (
    <LocationsTree
      locations={locations}
      loading={loading}
      showObservers
      locationPath={id => paths.orgLocationsEditFormPath(id)}
      committeePath={(locationId, committeeId) =>
        paths.orgLocationCommitteeEditFormPath(locationId, committeeId)
      }
      onCreate={values => createOrgLocation({ variables: values })}
      // Mehfil details are omitted, so they stay as they are.
      onMove={({ _id, name }, parentId) =>
        updateOrgLocation({ variables: { _id, name, parentId } })
      }
      onRefresh={() => refetch()}
    />
  );
};

export default List;
