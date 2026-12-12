import SimpleSchema from 'simpl-schema';

import { SOP_FINDING_STATUSES, SopFindingRefType } from 'meteor/idreesia-common/constants/hr/sop-rules';

import { identifiable, timestamps } from '../common';

// Something an approved SOP rule found. Each check updates the rule's
// findings: new ones are added, ones no longer found are removed, and the
// rest keep their status and NCR.
export default new SimpleSchema({
  ruleId: {
    type: String,
  },
  documentId: {
    type: String,
  },
  key: {
    type: String,
  },
  refType: {
    type: String,
    allowedValues: Object.values(SopFindingRefType),
  },
  refId: {
    type: String,
    optional: true,
  },
  label: {
    type: String,
  },
  details: {
    type: String,
    optional: true,
  },
  status: {
    type: String,
    allowedValues: [...SOP_FINDING_STATUSES],
  },
  firstFoundAt: {
    type: Date,
  },
  lastFoundAt: {
    type: Date,
  },
  dismissedAt: {
    type: Date,
    optional: true,
  },
  dismissedBy: {
    type: String,
    optional: true,
  },
  dismissReason: {
    type: String,
    optional: true,
    max: 1000,
  },
  ncrId: {
    type: String,
    optional: true,
  },
})
  .extend(identifiable)
  .extend(timestamps);
