import SimpleSchema from 'simpl-schema';

import { APPRAISAL_TYPES } from 'meteor/idreesia-common/constants/hr/qms';

import { identifiable, timestamps } from '../common';

// What an appraisal rates: its criteria, on a 1 to 5 scale.
export default new SimpleSchema({
  name: {
    type: String,
  },
  type: {
    type: String,
    allowedValues: [...APPRAISAL_TYPES],
  },
  // What each rating from 1 to 5 means.
  ratingLabels: {
    type: Array,
    minCount: 5,
    maxCount: 5,
  },
  'ratingLabels.$': {
    type: String,
  },
  criteria: {
    type: Array,
  },
  'criteria.$': {
    type: Object,
  },
  'criteria.$._id': {
    type: String,
  },
  'criteria.$.title': {
    type: String,
  },
  'criteria.$.description': {
    type: String,
    optional: true,
  },
  // Relative weight in the overall rating; 1 when not given.
  'criteria.$.weight': {
    type: Number,
    optional: true,
  },
  isActive: {
    type: Boolean,
  },
})
  .extend(identifiable)
  .extend(timestamps);
