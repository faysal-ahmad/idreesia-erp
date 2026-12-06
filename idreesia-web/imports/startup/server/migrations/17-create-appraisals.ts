import { Migrations } from 'meteor/quave:migrations';

import { seedProbationReviewTemplate } from 'meteor/idreesia-common/server/business-logic/hr-employees/appraisals';
import { ensureAppraisalIndexes } from 'meteor/idreesia-common/server/business-logic/hr-employees/qms-indexes';

Migrations.add({
  version: 17,
  name: 'Create HR appraisal indexes and an inactive probation review template',
  async up() {
    await ensureAppraisalIndexes();
    await seedProbationReviewTemplate();
  },
});
