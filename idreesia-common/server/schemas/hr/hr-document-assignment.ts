import SimpleSchema from 'simpl-schema';

import { HR_DOCUMENT_TARGET_TYPES } from 'meteor/idreesia-common/constants/hr/qms';

import { identifiable, timestamps } from '../common';

// Who a document applies to: everyone in a job, or one person.
export default new SimpleSchema({
  documentId: {
    type: String,
  },
  targetType: {
    type: String,
    allowedValues: [...HR_DOCUMENT_TARGET_TYPES],
  },
  targetId: {
    type: String,
  },
})
  .extend(identifiable)
  .extend(timestamps);
