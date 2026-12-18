import React, { useMemo, useState } from 'react';
import { type RouteComponentProps } from 'react-router';
import { useMutation, useQuery } from '@apollo/client/react';
import { Empty, Spin, Tabs } from 'antd';

import {
  OrgLocationTypes,
  type OrgLocationType,
} from 'meteor/idreesia-common/constants/organization';
import {
  useDynamicBreadcrumbs,
  useQueryParams,
} from 'meteor/idreesia-common/hooks/common';
import { message } from '/imports/ui/antd-feedback';
import { toLocationRecords } from '/imports/ui/modules/admin/org-locations/helpers';
import LocationMehfilDetails from '/imports/ui/modules/admin/org-locations/location-mehfil-details';
import LocationForm, {
  type LocationFormValues,
} from '/imports/ui/modules/admin/org-locations/location-form';
import AuditInfo from '/imports/ui/modules/common/audit-info/audit-info';
import { FormButtonsSaveCancel } from '/imports/ui/modules/helpers/fields';

import { useMehfilCoordinationAccess } from '../common/use-mehfil-coordination-access';
import { default as paths } from '../submodule-paths';
import {
  ALL_LOCATIONS,
  LOCATION_BY_ID,
  UPDATE_LOCATION,
  forgetOtherLocationLists,
} from './gql';
import LocationCommittees from './location-committees';

type Props = RouteComponentProps<{ locationId: string }>;

/**
 * A location's place in the hierarchy, a mehfil's details, and its committees
 * to look at. Its users, permissions and observers are managed in Admin.
 */
const EditForm = ({ match, history, location }: Props) => {
  const _id = match.params.locationId;
  const { queryParams } = useQueryParams({ history, location });
  const { canManageSetupData } = useMehfilCoordinationAccess();
  const [isFieldsTouched, setIsFieldsTouched] = useState(false);

  const { data: allData, loading: allLoading } = useQuery(ALL_LOCATIONS);
  const { data, loading, refetch } = useQuery(LOCATION_BY_ID, {
    variables: { _id },
    fetchPolicy: 'cache-and-network',
  });
  const [updateLocation] = useMutation(UPDATE_LOCATION, {
    refetchQueries: [
      'allMehfilCoordinationLocations',
      'mehfilCoordinationLocationById',
    ],
    update: forgetOtherLocationLists,
  });
  const orgLocation = data?.mehfilCoordinationLocationById;

  useDynamicBreadcrumbs([
    'Mehfil Coordination',
    'Setup',
    'Organization Locations',
    orgLocation?.name?.trim() || 'Edit',
  ]);

  const locations = useMemo(
    () => toLocationRecords(allData?.allMehfilCoordinationLocations),
    [allData]
  );

  if ((loading && !data) || (allLoading && !allData)) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!orgLocation) return <Empty description="Location not found" />;

  const type = orgLocation.type as OrgLocationType;
  const committees = (orgLocation.committees ?? []).flatMap(committee =>
    committee?._id ? [committee] : []
  );

  const handleFinish = (values: LocationFormValues) => {
    updateLocation({
      variables: {
        _id,
        name: values.name,
        parentId: type === OrgLocationTypes.ROOT ? null : values.parentId,
      },
    })
      .then(() => {
        message.success('Location saved', 2);
        setIsFieldsTouched(false);
      })
      .catch((error: Error) => {
        message.error(error.message, 5);
      });
  };

  return (
    <Tabs
      defaultActiveKey={(queryParams['default-active-tab'] as string) || 'general'}
      items={[
        {
          key: 'general',
          label: 'General Info',
          children: (
            <>
              <LocationForm
                locations={locations}
                editingId={_id}
                fixedType={type}
                initialValues={{
                  name: orgLocation.name ?? '',
                  type,
                  parentId: orgLocation.parentId,
                }}
                hideMehfilFields
                disabled={!canManageSetupData}
                onFieldsChange={() => setIsFieldsTouched(true)}
                onFinish={handleFinish}
              >
                {canManageSetupData ? (
                  <FormButtonsSaveCancel
                    handleCancel={() => history.push(paths.locationsPath)}
                    isFieldsTouched={isFieldsTouched}
                  />
                ) : null}
              </LocationForm>
              <AuditInfo record={orgLocation} />
            </>
          ),
        },
        ...(type === OrgLocationTypes.MEHFIL
          ? [
              {
                key: 'mehfil-details',
                label: 'Mehfil Details',
                children: (
                  <LocationMehfilDetails
                    key={_id}
                    details={orgLocation.mehfilDetails}
                    disabled={!canManageSetupData}
                    onSave={mehfilDetails =>
                      updateLocation({
                        variables: {
                          _id,
                          name: orgLocation.name ?? '',
                          parentId: orgLocation.parentId,
                          mehfilDetails,
                        },
                      })
                    }
                    onCancel={() => history.push(paths.locationsPath)}
                  />
                ),
              },
            ]
          : []),
        {
          key: 'committees',
          label: `Committees (${committees.length})`,
          children: (
            <LocationCommittees
              committees={committees}
              loading={loading}
              onRefresh={() => refetch()}
            />
          ),
        },
      ]}
    />
  );
};

export default EditForm;
