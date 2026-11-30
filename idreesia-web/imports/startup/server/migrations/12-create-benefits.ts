import { Migrations } from 'meteor/quave:migrations';

import { getSystemUser } from 'meteor/idreesia-common/server/business-logic/jobs/system-user';
import {
  backfillEmployeePay,
  ensureBenefitIndexes,
  migrateRashanMadadToBenefits,
  seedRashanMadadBenefitType,
} from 'meteor/idreesia-common/server/business-logic/hr-employees/benefit-migration';

Migrations.add({
  version: 12,
  name: 'Create benefits; move rashan madad into benefits; give employees their pay',
  async up() {
    await ensureBenefitIndexes();
    const user = await getSystemUser();
    const rashanTypeId = await seedRashanMadadBenefitType(user);
    const result = await migrateRashanMadadToBenefits(rashanTypeId);
    // eslint-disable-next-line no-console
    console.log('Moved rashan madad into salary-row benefits:', result);
    const employees = await backfillEmployeePay(user);
    // eslint-disable-next-line no-console
    console.log(`Gave ${employees} employees their pay from their salary rows.`);
  },
});
