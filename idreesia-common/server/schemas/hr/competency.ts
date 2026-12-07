import SimpleSchema from 'simpl-schema';

import { COMPETENCY_CATEGORIES } from 'meteor/idreesia-common/constants/hr/qms';

import { identifiable, timestamps } from '../common';

// A skill, qualification, certification, training or behaviour that jobs
// can require and employees hold.
export default new SimpleSchema({
  name: {
    type: String,
  },
  category: {
    type: String,
    allowedValues: [...COMPETENCY_CATEGORIES],
  },
  description: {
    type: String,
    optional: true,
  },
  // How long a record of it stays valid (e.g. first aid). Missing means it
  // never expires.
  validityMonths: {
    type: SimpleSchema.Integer,
    min: 1,
    optional: true,
  },
  isActive: {
    type: Boolean,
  },
})
  .extend(identifiable)
  .extend(timestamps);
