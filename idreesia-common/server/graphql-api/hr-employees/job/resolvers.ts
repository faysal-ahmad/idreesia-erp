import { Jobs } from 'meteor/idreesia-common/server/collections/hr';
import {
  countJobEmployees,
  createJob,
  removeJob,
  updateJob,
} from 'meteor/idreesia-common/server/business-logic/hr-employees/jobs';
import { setJobRequirements } from 'meteor/idreesia-common/server/business-logic/hr-employees/competencies';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  JobType: {
    usedCount: async jobType => countJobEmployees(jobType._id),
    requirements: async jobType => jobType.requirements ?? [],
  },

  JobRequirementType: {
    competency: async (requirement, args, { loaders }) =>
      loaders.hr.competencies.load(requirement.competencyId),
  },

  Query: {
    allJobs: async () => Jobs.find({}, { sort: { name: 1 } }).fetchAsync(),
    jobById: async (obj, { id }) => Jobs.findOneAsync(id),
  },

  Mutation: {
    createJob: async (
      obj,
      { name, urduName, description, startTime, endTime },
      { user }
    ) => createJob({ name, urduName, description, startTime, endTime }, user),

    updateJob: async (
      obj,
      { id, name, urduName, description, startTime, endTime },
      { user }
    ) => updateJob(id, { name, urduName, description, startTime, endTime }, user),

    removeJob: async (obj, { _id }) => removeJob(_id),

    setJobRequirements: async (
      obj,
      { jobId, requirements, responsibilities },
      { user }
    ) => setJobRequirements(jobId, requirements, responsibilities, user),
  },
};

export default resolvers;
