import SimpleSchema from 'simpl-schema';

import { INDUCTION_STATUSES } from 'meteor/idreesia-common/constants/hr/qms';

import { identifiable, timestamps } from '../common';

// One employee's induction: the template's items, copied when it starts.
export default new SimpleSchema({
  personId: {
    type: String,
  },
  templateId: {
    type: String,
  },
  templateName: {
    type: String,
  },
  startedOn: {
    type: Date,
  },
  items: {
    type: Array,
  },
  'items.$': {
    type: Object,
  },
  'items.$._id': {
    type: String,
  },
  'items.$.title': {
    type: String,
  },
  'items.$.documentId': {
    type: String,
    optional: true,
  },
  'items.$.courseId': {
    type: String,
    optional: true,
  },
  'items.$.completedOn': {
    type: Date,
    optional: true,
  },
  'items.$.completedBy': {
    type: String,
    optional: true,
  },
  'items.$.remarks': {
    type: String,
    optional: true,
  },
  status: {
    type: String,
    allowedValues: [...INDUCTION_STATUSES],
  },
  completedAt: {
    type: Date,
    optional: true,
  },
  version: {
    type: SimpleSchema.Integer,
  },
})
  .extend(identifiable)
  .extend(timestamps);
