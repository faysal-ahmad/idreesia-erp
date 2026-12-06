import SimpleSchema from 'simpl-schema';

import {
  TRAINING_ATTENDANCES,
  TRAINING_RESULTS,
  TRAINING_SESSION_STATUSES,
} from 'meteor/idreesia-common/constants/hr/qms';

import { identifiable, timestamps } from '../common';

// One run of a training course, with its attendees. Completing it records
// each attendee's attendance and result.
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
    allowedValues: [...TRAINING_SESSION_STATUSES],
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
    allowedValues: [...TRAINING_ATTENDANCES],
    optional: true,
  },
  'attendees.$.result': {
    type: String,
    allowedValues: [...TRAINING_RESULTS],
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
  // Checked some time after the session: did the training work?
  'attendees.$.effectiveness': {
    type: Object,
    optional: true,
  },
  'attendees.$.effectiveness.rating': {
    type: SimpleSchema.Integer,
    min: 1,
    max: 5,
  },
  'attendees.$.effectiveness.remarks': {
    type: String,
    optional: true,
  },
  'attendees.$.effectiveness.evaluatedOn': {
    type: Date,
  },
  'attendees.$.effectiveness.evaluatedBy': {
    type: String,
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
