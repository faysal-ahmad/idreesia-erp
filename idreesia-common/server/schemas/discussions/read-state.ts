import SimpleSchema from 'simpl-schema';

import { identifiable } from '../common';

export default new SimpleSchema({
  workspaceId: { type: String },
  userId: { type: String },
  lastReadAt: { type: Date },
}).extend(identifiable);
