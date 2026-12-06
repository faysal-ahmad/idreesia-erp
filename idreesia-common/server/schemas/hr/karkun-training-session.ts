import SimpleSchema from 'simpl-schema';

import {
  KARKUN_TRAINING_ATTENDANCES,
  KARKUN_TRAINING_RESULTS,
  KARKUN_TRAINING_SESSION_STATUSES,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';

import { identifiable, timestamps } from '../common';

// One run of a karkun training course, with its attendees. Completing it
// records each attendee's attendance and result.
export default new SimpleSchema({
  courseId: {
    type: String,
  },
  title: {
    type: String,
  },
  scheduledOn: {
    type: Date,
  },
  endsOn: {
    type: Date,
    optional: true,
  },
  // An internal trainer is a karkun; an external one is just a name.
  trainerPersonId: {
    type: String,
    optional: true,
  },
  trainerName: {
    type: String,
    optional: true,
  },
  venue: {
    type: String,
    optional: true,
  },
  remarks: {
    type: String,
    optional: true,
  },
  status: {
    type: String,
    allowedValues: [...KARKUN_TRAINING_SESSION_STATUSES],
  },
  attendees: {
    type: Array,
  },
  'attendees.$': {
    type: Object,
  },
  'attendees.$.personId': {
    type: String,
  },
  'attendees.$.attendance': {
    type: String,
    allowedValues: [...KARKUN_TRAINING_ATTENDANCES],
    optional: true,
  },
  'attendees.$.result': {
    type: String,
    allowedValues: [...KARKUN_TRAINING_RESULTS],
    optional: true,
  },
  'attendees.$.score': {
    type: Number,
    optional: true,
  },
  'attendees.$.remarks': {
    type: String,
    optional: true,
  },
  completedAt: {
    type: Date,
    optional: true,
  },
  completedBy: {
    type: String,
    optional: true,
  },
  cancelledAt: {
    type: Date,
    optional: true,
  },
  cancelledBy: {
    type: String,
    optional: true,
  },
  cancellationReason: {
    type: String,
    optional: true,
  },
  version: {
    type: SimpleSchema.Integer,
  },
})
  .extend(identifiable)
  .extend(timestamps);
