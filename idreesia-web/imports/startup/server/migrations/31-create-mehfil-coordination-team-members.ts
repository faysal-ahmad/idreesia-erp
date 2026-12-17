import { Migrations } from 'meteor/quave:migrations';

import { ensureTeamMemberIndexes } from 'meteor/idreesia-common/server/business-logic/mehfil-coordination/team-members';

Migrations.add({
  version: 31,
  name: 'Create the Mehfil Coordination team member indexes',
  async up() {
    await ensureTeamMemberIndexes();
  },
});
