import { Migrations } from 'meteor/quave:migrations';

import { ensureSecurityDrillIndexes } from 'meteor/idreesia-common/server/business-logic/security/drills';
import { ensureSecurityIncidentRiskIndexes } from 'meteor/idreesia-common/server/business-logic/security/incidents';
import { ensureSecurityInspectionIndexes } from 'meteor/idreesia-common/server/business-logic/security/inspections';
import { ensureSecurityRiskIndexes } from 'meteor/idreesia-common/server/business-logic/security/risks';

Migrations.add({
  version: 29,
  name: 'Create the Security risk register, inspection and drill indexes',
  async up() {
    await ensureSecurityRiskIndexes();
    await ensureSecurityIncidentRiskIndexes();
    await ensureSecurityInspectionIndexes();
    await ensureSecurityDrillIndexes();
  },
});
