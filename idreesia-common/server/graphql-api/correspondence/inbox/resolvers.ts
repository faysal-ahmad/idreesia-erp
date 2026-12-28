import {
  createInbox,
  getInbox,
  listInboxes,
  removeInbox,
  updateInbox,
  type InboxValues,
} from 'meteor/idreesia-common/server/business-logic/correspondence';

interface ResolverContext {
  user: { _id: string };
}

export default {
  Query: {
    correspondenceInboxes: async () => listInboxes(),
    managedCorrespondenceInboxes: async () => listInboxes(),
    managedCorrespondenceInboxById: async (_obj: unknown, { _id }: { _id: string }) =>
      getInbox(_id),
  },

  Mutation: {
    createCorrespondenceInbox: async (
      _obj: unknown,
      values: InboxValues,
      { user }: ResolverContext
    ) => createInbox(values, user),
    updateCorrespondenceInbox: async (
      _obj: unknown,
      { _id, ...values }: InboxValues & { _id: string },
      { user }: ResolverContext
    ) => updateInbox(_id, values, user),
    removeCorrespondenceInbox: async (
      _obj: unknown,
      { _id }: { _id: string },
      { user }: ResolverContext
    ) => removeInbox(_id, user),
  },
};
