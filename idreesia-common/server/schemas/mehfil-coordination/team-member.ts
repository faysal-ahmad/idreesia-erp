import SimpleSchema from 'simpl-schema';

import { identifiable, timestamps } from '../common';

// A karkun who is currently on the mehfil coordination team, one of those who
// go on visits. Being on the team gives no access to the module.
export default new SimpleSchema({
  personId: { type: String },
})
  .extend(identifiable)
  .extend(timestamps);
