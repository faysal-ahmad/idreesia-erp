import SimpleSchema from 'simpl-schema';

import {
  KARKUN_FILE_OWNER_TYPES,
  KarkunFileStatus,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';

import { identifiable, timestamps } from '../common';

// A file kept against a karkun quality record (evidence of a competence, a
// training session's attendance sheet). The file itself is in object storage.
export default new SimpleSchema({
  ownerType: { type: String, allowedValues: [...KARKUN_FILE_OWNER_TYPES] },
  ownerId: { type: String },
  name: { type: String },
  fileName: { type: String },
  mimeType: { type: String },
  size: { type: SimpleSchema.Integer, min: 0 },
  fileKey: { type: String },
  status: { type: String, allowedValues: Object.values(KarkunFileStatus) },
  uploadExpiresAt: { type: Date, optional: true },
})
  .extend(identifiable)
  .extend(timestamps);
