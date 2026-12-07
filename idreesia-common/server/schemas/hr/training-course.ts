import SimpleSchema from 'simpl-schema';

import {
  MAX_COMPETENCY_LEVEL,
  MIN_COMPETENCY_LEVEL,
  TRAINING_DELIVERY_TYPES,
} from 'meteor/idreesia-common/constants/hr/qms';

import { identifiable, timestamps } from '../common';

// A course HR runs sessions of. Passing a session gives each attendee the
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
    min: MIN_COMPETENCY_LEVEL,
    max: MAX_COMPETENCY_LEVEL,
  },
  durationHours: {
    type: Number,
    min: 0,
    optional: true,
  },
  deliveryType: {
    type: String,
    allowedValues: [...TRAINING_DELIVERY_TYPES],
  },
  isActive: {
    type: Boolean,
  },
})
  .extend(identifiable)
  .extend(timestamps);
