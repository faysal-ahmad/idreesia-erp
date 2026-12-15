import SimpleSchema from 'simpl-schema';

import { SECURITY_INCIDENT_SEVERITIES } from 'meteor/idreesia-common/constants/security/incidents';

import { identifiable, timestamps } from '../common';

/** A kind of security incident (Administration → Incident Categories). */
export default new SimpleSchema({
  name: {
    type: String,
  },
  description: {
    type: String,
    optional: true,
  },
  // Pre-filled on a new incident of this category.
  defaultSeverity: {
    type: String,
    allowedValues: [...SECURITY_INCIDENT_SEVERITIES],
  },
  // Set on the categories the system relies on (e.g. procedure-breach), which can't be deleted.
  systemKey: {
    type: String,
    optional: true,
  },
  isActive: {
    type: Boolean,
  },
})
  .extend(identifiable)
  .extend(timestamps);
