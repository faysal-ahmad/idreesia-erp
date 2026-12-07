import SimpleSchema from 'simpl-schema';

import { KARKUN_COMPETENCY_CATEGORIES } from 'meteor/idreesia-common/constants/hr/karkun-qms';

import { identifiable, timestamps } from '../common';

// A skill, qualification, certification, training or behaviour that duties
// can require and karkuns hold. HR - Karkuns' own catalogue.
export default new SimpleSchema({
  name: {
    type: String,
  },
  category: {
    type: String,
    allowedValues: [...KARKUN_COMPETENCY_CATEGORIES],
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
