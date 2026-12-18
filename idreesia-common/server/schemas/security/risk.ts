import SimpleSchema from 'simpl-schema';

import {
  SECURITY_RISK_RATINGS,
  SECURITY_RISK_STATUSES,
} from 'meteor/idreesia-common/constants/security/qms';

import { identifiable, timestamps } from '../common';

const rating = { type: SimpleSchema.Integer, allowedValues: [...SECURITY_RISK_RATINGS] };

// A risk in the register: how likely and how bad, before and after its
// controls. One with an event is part of that event's pre-event assessment.
export default new SimpleSchema({
  riskNo: { type: String },
  title: { type: String },
  description: { type: String, optional: true },
  eventId: { type: String, optional: true },
  areaId: { type: String, optional: true },
  likelihood: rating,
  impact: rating,
  // What is in place, or planned, to reduce it.
  controls: { type: Array },
  'controls.$': { type: String },
  residualLikelihood: { ...rating, optional: true },
  residualImpact: { ...rating, optional: true },
  ownerPersonId: { type: String, optional: true },
  reviewDate: { type: Date, optional: true },
  reviews: { type: Array },
  'reviews.$': { type: Object },
  'reviews.$.at': { type: Date },
  'reviews.$.by': { type: String },
  'reviews.$.notes': { type: String, optional: true },
  status: { type: String, allowedValues: [...SECURITY_RISK_STATUSES] },
  closedAt: { type: Date, optional: true },
  closedBy: { type: String, optional: true },
  closureReason: { type: String, optional: true },
  version: { type: SimpleSchema.Integer },
})
  .extend(identifiable)
  .extend(timestamps);
