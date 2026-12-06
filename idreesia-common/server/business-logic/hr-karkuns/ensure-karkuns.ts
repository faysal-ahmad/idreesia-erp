import { People } from 'meteor/idreesia-common/server/collections/common';

export interface EnsureKarkunsOptions {
  /** Also refuse karkuns who have been deleted (soft delete). */
  excludeDeleted?: boolean;
}

export async function ensureKarkuns(
  ids: Array<string | null | undefined>,
  { excludeDeleted = false }: EnsureKarkunsOptions = {}
) {
  const unique = [...new Set(ids.filter((id): id is string => !!id))];
  if (unique.length === 0) return;

  const people = await People.find({
    _id: { $in: unique },
  }).fetchAsync();
  const valid = new Set(
    people
      .filter(person => person.isKarkun && !(excludeDeleted && person.deletedAt))
      .map(person => person._id)
  );
  if (unique.some(id => !valid.has(id))) {
    throw new Error('Please select a valid karkun.');
  }
}
