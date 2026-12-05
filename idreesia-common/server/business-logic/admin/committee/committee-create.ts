import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { Committees } from 'meteor/idreesia-common/server/collections/admin';

import { assertLocationExists } from '../org-locations';
import { enableCommitteeFeature } from './committee-features';
import { addCommitteeSampleData } from './committee-sample-data';

export interface CreateCommitteeInput {
  name: string;
  color?: string | null;
  description?: string | null;
  locationId: string;
  features?: string[] | null;
  /** Adds sample data for the enabled features. */
  includeSampleData?: boolean | null;
}

/**
 * Creates a committee under a location and enables the given features on it.
 * Everything happens in one transaction: if a feature can't be set up (e.g.
 * chat is unreachable), the committee isn't created either. With
 * `includeSampleData`, the enabled features are given sample records.
 */
export const createCommittee = (input: CreateCommitteeInput, userId: string) =>
  runInTransaction(async () => {
    const { name, color, description, locationId } = input;
    await assertLocationExists(locationId);

    const date = new Date();
    const committeeId = await Committees.insertAsync({
      name,
      color,
      description,
      locationId,
      members: [],
      createdAt: date,
      createdBy: userId,
      updatedAt: date,
      updatedBy: userId,
    });

    for (const featureKey of new Set(input.features ?? [])) {
      await enableCommitteeFeature(committeeId, featureKey, userId);
    }
    if (input.includeSampleData) {
      await addCommitteeSampleData(committeeId, userId);
    }

    return Committees.findOneAsync(committeeId);
  });
