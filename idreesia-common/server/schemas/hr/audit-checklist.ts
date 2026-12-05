import SimpleSchema from 'simpl-schema';

import { AUDIT_AUTO_CHECKS } from 'meteor/idreesia-common/constants/hr/qms';

import { identifiable, timestamps } from '../common';

// What an internal HR audit checks.
export default new SimpleSchema({
  name: {
    type: String,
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
  'items.$.guidance': {
    type: String,
    optional: true,
  },
  // Checked by the ERP from the quality records.
  'items.$.autoCheck': {
    type: String,
    optional: true,
    allowedValues: [...AUDIT_AUTO_CHECKS],
  },
  isActive: {
    type: Boolean,
  },
})
  .extend(identifiable)
  .extend(timestamps);
