import { Jobs } from 'meteor/idreesia-common/server/collections/hr';

export default {
  Query: {
    referenceJobs: async () => Jobs.find({}, { sort: { name: 1 } }).fetchAsync(),
  },
};
