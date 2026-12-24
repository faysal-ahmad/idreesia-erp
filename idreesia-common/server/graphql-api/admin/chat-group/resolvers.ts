import { getChatGroupsUsage } from 'meteor/idreesia-common/server/business-logic/admin';

export default {
  Query: {
    chatGroupsUsage: async () => getChatGroupsUsage(),
  },
};
