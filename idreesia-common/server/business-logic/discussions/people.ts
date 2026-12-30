import { Users } from 'meteor/idreesia-common/server/collections/admin';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  getPersonImageUrls,
  type PersonImageFields,
} from 'meteor/idreesia-common/server/business-logic/common/person-images';

export interface DiscussionUser {
  userId: string;
  username: string | null;
  /** Display name, else the person's name, else the user name. */
  name: string | null;
  imageUrl: string | null;
  imageThumbnailUrl: string | null;
}

/** Names and profile pictures of ERP users, by user id. */
export const getDiscussionUsers = async (
  userIds: string[]
): Promise<Map<string, DiscussionUser>> => {
  const ids = [...new Set(userIds.filter(Boolean))];
  if (ids.length === 0) return new Map();

  const users = await Users.find(
    { _id: { $in: ids } },
    { fields: { username: 1, 'profile.name': 1, personId: 1 } }
  ).fetchAsync();
  const personIds = users
    .map(user => user.personId)
    .filter((id): id is string => !!id);
  const people = (await People.find(
    { _id: { $in: personIds } },
    {
      fields: {
        'sharedData.name': 1,
        'sharedData.imageKey': 1,
        'sharedData.imageThumbnailKey': 1,
      },
    }
  ).fetchAsync()) as Array<{
    _id: string;
    sharedData?: PersonImageFields & { name?: string };
  }>;
  const sharedById = new Map(people.map(({ _id, sharedData }) => [_id, sharedData]));

  return new Map(
    users.map(user => {
      const shared = user.personId ? sharedById.get(user.personId) : undefined;
      return [
        user._id,
        {
          userId: user._id,
          username: user.username ?? null,
          name: user.profile?.name || shared?.name || user.username || null,
          ...getPersonImageUrls(shared),
        },
      ];
    })
  );
};
