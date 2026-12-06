import SimpleSchema from 'simpl-schema';

import {
  KARKUN_COMPETENCE_SOURCES,
  MAX_KARKUN_COMPETENCY_LEVEL,
  MIN_KARKUN_COMPETENCY_LEVEL,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';

import { identifiable, timestamps } from '../common';

// A competency a karkun holds, at a level, from a date. Renewing it adds a
// record; the latest one (isCurrent) is the one that counts, and the older
// ones stay as history.
export default new SimpleSchema({
  personId: {
    type: String,
  },
  competencyId: {
    type: String,
  },
  level: {
    type: SimpleSchema.Integer,
    min: MIN_KARKUN_COMPETENCY_LEVEL,
    max: MAX_KARKUN_COMPETENCY_LEVEL,
  },
  achievedOn: {
    type: Date,
  },
  expiresOn: {
    type: Date,
    optional: true,
  },
  source: {
    type: String,
    allowedValues: [...KARKUN_COMPETENCE_SOURCES],
  },
  // The training session that gave it, when source is training.
  trainingSessionId: {
    type: String,
    optional: true,
  },
  remarks: {
    type: String,
    optional: true,
  },
  verifiedAt: {
    type: Date,
    optional: true,
  },
  verifiedBy: {
    type: String,
    optional: true,
  },
  isCurrent: {
    type: Boolean,
  },
})
  .extend(identifiable)
  .extend(timestamps);
