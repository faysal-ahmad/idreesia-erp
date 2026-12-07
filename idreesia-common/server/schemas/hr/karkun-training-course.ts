import SimpleSchema from 'simpl-schema';

import {
  KARKUN_TRAINING_DELIVERY_TYPES,
  MAX_KARKUN_COMPETENCY_LEVEL,
  MIN_KARKUN_COMPETENCY_LEVEL,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';

import { identifiable, timestamps } from '../common';

// A course karkuns are trained on. Passing a session gives each attendee the
// course's competencies at their levels.
export default new SimpleSchema({
  title: {
    type: String,
  },
  description: {
    type: String,
    optional: true,
  },
  competencies: {
    type: Array,
  },
  'competencies.$': {
    type: Object,
  },
  'competencies.$.competencyId': {
    type: String,
  },
  'competencies.$.level': {
    type: SimpleSchema.Integer,
    min: MIN_KARKUN_COMPETENCY_LEVEL,
    max: MAX_KARKUN_COMPETENCY_LEVEL,
  },
  durationHours: {
    type: Number,
    min: 0,
    optional: true,
  },
  deliveryType: {
    type: String,
    allowedValues: [...KARKUN_TRAINING_DELIVERY_TYPES],
  },
  isActive: {
    type: Boolean,
  },
})
  .extend(identifiable)
  .extend(timestamps);
