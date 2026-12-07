import SimpleSchema from 'simpl-schema';

import { KARKUN_DOCUMENT_TARGET_TYPES } from 'meteor/idreesia-common/constants/hr/karkun-qms';

import { identifiable, timestamps } from '../common';

// Who a karkun document applies to: the karkuns on a duty's teams, a team's
// members, or one karkun.
export default new SimpleSchema({
  documentId: {
    type: String,
  },
  targetType: {
    type: String,
    allowedValues: [...KARKUN_DOCUMENT_TARGET_TYPES],
  },
  targetId: {
    type: String,
  },
})
  .extend(identifiable)
  .extend(timestamps);
