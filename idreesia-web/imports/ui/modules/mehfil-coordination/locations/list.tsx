import React, { useMemo } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';

import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import { toLocationRecords } from '/imports/ui/modules/admin/org-locations/helpers';
import LocationsTree from '/imports/ui/modules/admin/org-locations/locations-tree';

import { useMehfilCoordinationAccess } from '../common/use-mehfil-coordination-access';
import { default as paths } from '../submodule-paths';
import {
  ALL_LOCATIONS,
  CREATE_LOCATION,
  UPDATE_LOCATION,
  forgetOtherLocationLists,
} from './gql';

const List = () => {
  useBreadcrumbs(['Mehfil Coordination', 'Setup', 'Organization Locations']);
  const { canManageSetupData } = useMehfilCoordinationAccess();
  const { data, loading, refetch } = useQuery(ALL_LOCATIONS, {
    fetchPolicy: 'cache-and-network',
  });
  const [createLocation] = useMutation(CREATE_LOCATION, {
    refetchQueries: ['allMehfilCoordinationLocations'],
    update: forgetOtherLocationLists,
  });
  const [updateLocation] = useMutation(UPDATE_LOCATION, {
    refetchQueries: ['allMehfilCoordinationLocations'],
    update: forgetOtherLocationLists,
  });

  const locations = useMemo(
    () => toLocationRecords(data?.allMehfilCoordinationLocations),
    [data]
  );

  return (
    <LocationsTree
      locations={locations}
      loading={loading}
      canManage={canManageSetupData}
      locationPath={id => paths.locationsEditFormPath(id)}
      onCreate={values => createLocation({ variables: values })}
      onMove={({ _id, name }, parentId) =>
        updateLocation({ variables: { _id, name, parentId } })
      }
      onRefresh={() => refetch()}
    />
  );
};

export default List;
