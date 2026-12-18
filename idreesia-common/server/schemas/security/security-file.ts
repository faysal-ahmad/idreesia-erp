import SimpleSchema from 'simpl-schema';

import {
  SECURITY_FILE_OWNER_TYPES,
  SecurityFileStatus,
} from 'meteor/idreesia-common/constants/security/incidents';

import { identifiable, timestamps } from '../common';

// A file kept against a security record (an incident's evidence). The file
// itself is in object storage, under StorageFolders.SecurityFiles.
export default new SimpleSchema({
  ownerType: { type: String, allowedValues: [...SECURITY_FILE_OWNER_TYPES] },
  ownerId: { type: String },
  name: { type: String },
  fileName: { type: String },
  mimeType: { type: String },
  size: { type: SimpleSchema.Integer, min: 0 },
  fileKey: { type: String },
  status: { type: String, allowedValues: Object.values(SecurityFileStatus) },
  uploadExpiresAt: { type: Date, optional: true },
})
  .extend(identifiable)
  .extend(timestamps);
