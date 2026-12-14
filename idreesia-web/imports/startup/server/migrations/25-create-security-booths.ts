import { Migrations } from 'meteor/quave:migrations';

import { SecurityBoothTypes } from 'meteor/idreesia-common/constants/security';
import { SecurityBooths } from 'meteor/idreesia-common/server/collections/security';
import { createSecurityBooth } from 'meteor/idreesia-common/server/business-logic/security/booths';

// Security had a single booth, which issued night stay cards from the old
// Registration page. It becomes the first booth; the others are added from
// Administration > Manage Security Booths.
const EXISTING_BOOTH_NAME = 'Night Stay Counter';

Migrations.add({
  version: 25,
  name: 'Create the Night Stay Counter security booth',
  async up() {
    const existing = await SecurityBooths.findOneAsync({
      name: { $regex: `^${EXISTING_BOOTH_NAME}$`, $options: 'i' },
    });
    if (existing) return;

    await createSecurityBooth(
      { name: EXISTING_BOOTH_NAME, boothType: SecurityBoothTypes.NIGHT_STAY_CARD },
      { _id: 'migration' }
    );
  },
});
