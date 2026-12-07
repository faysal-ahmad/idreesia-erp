import SimpleSchema from 'simpl-schema';

import {
  HR_FILE_OWNER_TYPES,
  HrFileStatus,
} from 'meteor/idreesia-common/constants/hr/qms';

import { identifiable, timestamps } from '../common';

// A file HR keeps against a record (evidence of a competence, a training
// session's attendance sheet). The file itself is in object storage.
export default new SimpleSchema({
  ownerType: { type: String, allowedValues: [...HR_FILE_OWNER_TYPES] },
  ownerId: { type: String },
  name: { type: String },
  fileName: { type: String },
  mimeType: { type: String },
  size: { type: SimpleSchema.Integer, min: 0 },
  fileKey: { type: String },
  status: { type: String, allowedValues: Object.values(HrFileStatus) },
  uploadExpiresAt: { type: Date, optional: true },
})
  .extend(identifiable)
  .extend(timestamps);
