import SimpleSchema from 'simpl-schema';

import {
  MAX_KARKUN_COMPETENCY_LEVEL,
  MIN_KARKUN_COMPETENCY_LEVEL,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';

import { identifiable, timestamps } from '../common';

export default new SimpleSchema({
  name: {
    type: String,
  },
  urduName: {
    type: String,
    optional: true,
  },
  isMehfilDuty: {
    type: Boolean,
  },
  description: {
    type: String,
    optional: true,
  },
  // The competencies (from the karkun QMS catalogue) karkuns on this duty
  // need. Missing ones show as warnings on the duty roster; they never stop
  // a karkun being planned.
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
    min: MIN_KARKUN_COMPETENCY_LEVEL,
    max: MAX_KARKUN_COMPETENCY_LEVEL,
  },
  'requirements.$.isMandatory': {
    type: Boolean,
  },
})
  .extend(identifiable)
  .extend(timestamps);
