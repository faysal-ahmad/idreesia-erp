import SimpleSchema from 'simpl-schema';

import { ATTENDANCE_GEOFENCE_METERS } from 'meteor/idreesia-common/constants/duties-attendance';
import { identifiable, timestamps } from '../common';

export default new SimpleSchema({
  name: {
    type: String,
  },
  dutyId: {
    type: String,
  },
  latitude: {
    type: Number,
    optional: true,
  },
  longitude: {
    type: Number,
    optional: true,
  },
  // Attendance geofence radius in metres around the location. Missing:
  // no geofence. Only with a location set.
  attendanceGeofenceMeters: {
    type: SimpleSchema.Integer,
    optional: true,
    allowedValues: [...ATTENDANCE_GEOFENCE_METERS],
  },
})
  .extend(identifiable)
  .extend(timestamps);
