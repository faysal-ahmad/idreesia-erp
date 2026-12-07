import SimpleSchema from 'simpl-schema';

import { KARKUN_AUDIT_AUTO_CHECKS } from 'meteor/idreesia-common/constants/hr/karkun-qms';

import { identifiable, timestamps } from '../common';

// What a duty readiness audit checks.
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
  // Checked by the ERP from the quality and duty records.
  'items.$.autoCheck': {
    type: String,
    optional: true,
    allowedValues: [...KARKUN_AUDIT_AUTO_CHECKS],
  },
  isActive: {
    type: Boolean,
  },
})
  .extend(identifiable)
  .extend(timestamps);
