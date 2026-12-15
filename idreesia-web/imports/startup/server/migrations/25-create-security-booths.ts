import { Migrations } from 'meteor/quave:migrations';

import { Permissions } from 'meteor/idreesia-common/constants';
import { SecurityBoothTypes } from 'meteor/idreesia-common/constants/security';
import {
  Committees,
  UserGroups,
  Users,
} from 'meteor/idreesia-common/server/collections/admin';
import { SecurityBooths } from 'meteor/idreesia-common/server/collections/security';
import { createSecurityBooth } from 'meteor/idreesia-common/server/business-logic/security/booths';
import { ensureCardNumberIndexes } from 'meteor/idreesia-common/server/business-logic/security/card-numbers';
import { ensureVisitorCardIndexes } from 'meteor/idreesia-common/server/business-logic/security/visitor-cards';
import { ensureVisitorStayBoothIndex } from 'meteor/idreesia-common/server/business-logic/security/visitor-stays';

// Security had a single booth, which issued night stay cards from the old
// Registration page. It becomes the first booth; the others are added from
// Administration > Security Booths.
const EXISTING_BOOTH_NAME = 'Night Stay Counter';
const EXISTING_BOOTH_CODE = 'NS';

// Bag and parking tokens became printed cards. Whoever held a token
// permission - users, user groups and committees - gets the card one.
const RENAMES: [string, string][] = [
  ['security-issue-parking-token', Permissions.SECURITY_ISSUE_PARKING_CARD],
  ['security-issue-baggage-token', Permissions.SECURITY_ISSUE_BAGGAGE_CARD],
];

// MongoDB's error code for a collection that doesn't exist.
const NAMESPACE_NOT_FOUND = 26;

Migrations.add({
  version: 25,
  name: 'Create the Night Stay Counter security booth; replace visitor tokens with cards',
  async up() {
    const existing = await SecurityBooths.findOneAsync({
      name: { $regex: `^${EXISTING_BOOTH_NAME}$`, $options: 'i' },
    });
    if (!existing) {
      await createSecurityBooth(
        {
          name: EXISTING_BOOTH_NAME,
          code: EXISTING_BOOTH_CODE,
          boothType: SecurityBoothTypes.NIGHT_STAY_CARD,
        },
        { _id: 'migration' }
      );
    }

    for (const collection of [Users, UserGroups, Committees]) {
      const raw = collection.rawCollection();
      for (const [from, to] of RENAMES) {
        await raw.updateMany({ permissions: from }, { $addToSet: { permissions: to } });
        await raw.updateMany({ permissions: from }, { $pull: { permissions: from } });
      }
    }

    // Tokens never went into use, so nothing in them is kept.
    try {
      await SecurityBooths.rawDatabase().dropCollection('security-visitor-tokens');
    } catch (error) {
      if ((error as { code?: number }).code !== NAMESPACE_NOT_FOUND) throw error;
    }

    await ensureVisitorCardIndexes();
    await ensureVisitorStayBoothIndex();
    await ensureCardNumberIndexes();
  },
});
