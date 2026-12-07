import SimpleSchema from 'simpl-schema';

import { ACKNOWLEDGEMENT_METHODS } from 'meteor/idreesia-common/constants/hr/qms';

import { identifiable, timestamps } from '../common';

// A person has read and understood one revision of a document.
export default new SimpleSchema({
  documentId: {
    type: String,
  },
  revisionId: {
    type: String,
  },
  personId: {
    type: String,
  },
  acknowledgedAt: {
    type: Date,
  },
  method: {
    type: String,
    allowedValues: [...ACKNOWLEDGEMENT_METHODS],
  },
  recordedBy: {
    type: String,
    optional: true,
  },
})
  .extend(identifiable)
  .extend(timestamps);
