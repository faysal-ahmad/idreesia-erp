import type { OrgLocationType } from 'meteor/idreesia-common/constants/organization';

import type { LocationFormValues } from './location-form';
import type { LocationRecord } from './org-location-types';

/** A location as the Admin and Mehfil Coordination queries return it. */
interface LocationRow {
  _id?: string | null;
  name?: string | null;
  type?: string | null;
  parentId?: string | null;
  allParentIds?: (string | null)[] | null;
  observerKarkunIds?: (string | null)[] | null;
  committees?: ({ _id?: string | null; name?: string | null } | null)[] | null;
}

export const toLocationRecords = (
  rows: (LocationRow | null)[] | null | undefined
): LocationRecord[] =>
  (rows ?? []).flatMap(row =>
    row?._id && row.name && row.type
      ? [
          {
            _id: row._id,
            name: row.name,
            type: row.type as OrgLocationType,
            parentId: row.parentId,
            allParentIds: (row.allParentIds ?? []).filter(
              (id): id is string => id != null
            ),
            observerCount: (row.observerKarkunIds ?? []).length,
            committees: (row.committees ?? []).flatMap(committee =>
              committee?._id && committee.name
                ? [{ _id: committee._id, name: committee.name }]
                : []
            ),
          },
        ]
      : []
  );

export const toMehfilDetails = (values: LocationFormValues) => ({
  address: values.address,
  mehfilStartYear: values.mehfilStartYear,
  timingDetails: values.timingDetails,
  lcdAvailability: !!values.lcdAvailability,
  tabAvailability: !!values.tabAvailability,
  otherMehfilDetails: values.otherMehfilDetails,
  latitude: values.latitude ?? undefined,
  longitude: values.longitude ?? undefined,
  attendanceGeofenceMeters: values.attendanceGeofenceMeters || undefined,
});
