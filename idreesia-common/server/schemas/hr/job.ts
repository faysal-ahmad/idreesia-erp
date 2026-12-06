import SimpleSchema from 'simpl-schema';

import {
  MAX_COMPETENCY_LEVEL,
  MIN_COMPETENCY_LEVEL,
} from 'meteor/idreesia-common/constants/hr/qms';

import { identifiable, timestamps } from '../common';

export default new SimpleSchema({
  name: {
    type: String,
  },
  urduName: {
    type: String,
    optional: true,
  },
  description: {
    type: String,
    optional: true,
  },
  // Time of day the job starts and ends (Karachi), stored like a duty
  // shift's. A kiosk check-in is judged present or late from the start.
  startTime: {
    type: String,
    optional: true,
  },
  endTime: {
    type: String,
    optional: true,
  },
  // What the job holder answers for and may decide (quality records).
  responsibilities: {
    type: String,
    optional: true,
  },
  // The competencies the job needs, each at a level (1-4). A mandatory one
  // must be held before the employee works on their own.
  requirements: {
    type: Array,
    optional: true,
  },
  'requirements.$': {
    type: Object,
  },
  'requirements.$.competencyId': {
    type: String,
  },
  'requirements.$.requiredLevel': {
    type: SimpleSchema.Integer,
    min: MIN_COMPETENCY_LEVEL,
    max: MAX_COMPETENCY_LEVEL,
  },
  'requirements.$.isMandatory': {
    type: Boolean,
  },
})
  .extend(identifiable)
  .extend(timestamps);
