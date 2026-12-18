import SimpleSchema from 'simpl-schema';

import {
  SECURITY_INCIDENT_ACTION_TYPES,
  SECURITY_INCIDENT_PERSON_ROLES,
  SECURITY_INCIDENT_ROOT_CAUSE_CATEGORIES,
  SECURITY_INCIDENT_SEVERITIES,
  SECURITY_INCIDENT_SOURCES,
  SECURITY_INCIDENT_STATUSES,
} from 'meteor/idreesia-common/constants/security/incidents';

import { identifiable, timestamps } from '../common';

// A security incident: what happened and where, the people involved, a
// running timeline, the investigation, and the corrective actions with
// their verification.
export default new SimpleSchema({
  incidentNo: { type: String },
  title: { type: String },
  occurredAt: { type: Date },
  reportedAt: { type: Date },
  reportedBy: { type: String },
  categoryId: { type: String },
  severity: { type: String, allowedValues: [...SECURITY_INCIDENT_SEVERITIES] },
  source: { type: String, allowedValues: [...SECURITY_INCIDENT_SOURCES] },
  // The record it came from (an inspection, a drill, an alert).
  sourceRefId: { type: String, optional: true },

  // Where it happened: any of these that apply.
  eventId: { type: String, optional: true },
  boothId: { type: String, optional: true },
  areaId: { type: String, optional: true },
  locationText: { type: String, optional: true },
  // The risk in the register this incident is an instance of.
  riskId: { type: String, optional: true },

  description: { type: String },
  immediateActionTaken: { type: String, optional: true },

  people: { type: Array },
  'people.$': { type: Object },
  'people.$._id': { type: String },
  'people.$.role': { type: String, allowedValues: [...SECURITY_INCIDENT_PERSON_ROLES] },
  // A person on record (visitor, karkun or employee); otherwise the name and details below.
  'people.$.personId': { type: String, optional: true },
  'people.$.name': { type: String, optional: true },
  'people.$.cnicNumber': { type: String, optional: true },
  'people.$.phoneNumber': { type: String, optional: true },
  'people.$.notes': { type: String, optional: true },

  // Append-only.
  timeline: { type: Array },
  'timeline.$': { type: Object },
  'timeline.$._id': { type: String },
  'timeline.$.at': { type: Date },
  'timeline.$.text': { type: String },
  'timeline.$.by': { type: String },

  // The investigation.
  investigatorPersonId: { type: String, optional: true },
  findings: { type: String, optional: true },
  rootCause: { type: String, optional: true },
  rootCauseCategory: {
    type: String,
    optional: true,
    allowedValues: [...SECURITY_INCIDENT_ROOT_CAUSE_CATEGORIES],
  },
  contributingFactors: { type: Array, optional: true },
  'contributingFactors.$': { type: String },

  // Hidden from everyone without the restricted permission.
  isRestricted: { type: Boolean },
  status: { type: String, allowedValues: [...SECURITY_INCIDENT_STATUSES] },

  actions: { type: Array },
  'actions.$': { type: Object },
  'actions.$._id': { type: String },
  'actions.$.type': { type: String, allowedValues: [...SECURITY_INCIDENT_ACTION_TYPES] },
  'actions.$.description': { type: String },
  'actions.$.ownerPersonId': { type: String, optional: true },
  'actions.$.dueDate': { type: Date },
  'actions.$.completedOn': { type: Date, optional: true },
  'actions.$.completedBy': { type: String, optional: true },
  'actions.$.remarks': { type: String, optional: true },

  // Every verification, oldest first; an ineffective one reopened the actions.
  verifications: { type: Array },
  'verifications.$': { type: Object },
  'verifications.$.effective': { type: Boolean },
  'verifications.$.remarks': { type: String, optional: true },
  'verifications.$.verifiedOn': { type: Date },
  'verifications.$.verifiedBy': { type: String },

  // When it first moved on from reported (investigation started or actions planned).
  acknowledgedAt: { type: Date, optional: true },
  implementedAt: { type: Date, optional: true },
  // Why it was closed with no actions.
  noActionReason: { type: String, optional: true },
  closedAt: { type: Date, optional: true },
  closedBy: { type: String, optional: true },
  cancelledAt: { type: Date, optional: true },
  cancelledBy: { type: String, optional: true },
  cancellationReason: { type: String, optional: true },
  // Every time a closed incident was reopened, oldest first.
  reopenings: { type: Array },
  'reopenings.$': { type: Object },
  'reopenings.$.reason': { type: String },
  'reopenings.$.at': { type: Date },
  'reopenings.$.by': { type: String },

  version: { type: SimpleSchema.Integer },
})
  .extend(identifiable)
  .extend(timestamps);
