import { Migrations } from 'meteor/quave:migrations';

import { getSystemUser } from 'meteor/idreesia-common/server/business-logic/jobs/system-user';
import {
  ensurePaymentIndexes,
  ensureUniqueSalaryRows,
  migrateLegacyLoans,
  seedDefaultBonusTypes,
} from 'meteor/idreesia-common/server/business-logic/hr-employees/loan-migration';

Migrations.add({
  version: 11,
  name: 'Create loans and bonuses; move salary-sheet loan balances into loans',
  async up() {
    await ensurePaymentIndexes();
    const user = await getSystemUser();
    const result = await migrateLegacyLoans(user);
    // eslint-disable-next-line no-console
    console.log('Moved salary-sheet loans into the loan register:', result);
    const unique = await ensureUniqueSalaryRows();
    // eslint-disable-next-line no-console
    console.log(`One salary row per person per month enforced: ${unique}`);
    await seedDefaultBonusTypes(user);
  },
});
