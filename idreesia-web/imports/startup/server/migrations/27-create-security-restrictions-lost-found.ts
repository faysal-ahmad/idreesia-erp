import { Migrations } from 'meteor/quave:migrations';

import { ensureSecurityLostFoundIndexes } from 'meteor/idreesia-common/server/business-logic/security/lost-found';
import { ensureSecurityRestrictionIndexes } from 'meteor/idreesia-common/server/business-logic/security/restrictions';

Migrations.add({
  version: 27,
  name: 'Create the Security ban / watch list and lost & found indexes',
  async up() {
    await ensureSecurityRestrictionIndexes();
    await ensureSecurityLostFoundIndexes();
  },
});
