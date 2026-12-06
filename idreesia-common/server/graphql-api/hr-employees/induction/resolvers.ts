import { InductionTemplates } from 'meteor/idreesia-common/server/collections/hr';
import {
  completeInductionItem,
  countInductionTemplateUses,
  createInductionTemplate,
  getEmployeeInduction,
  removeInductionTemplate,
  reopenInductionItem,
  startInduction,
  updateInductionTemplate,
} from 'meteor/idreesia-common/server/business-logic/hr-employees/inductions';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const itemLinks: ResolverMap = {
  document: async (item, args, { loaders }) =>
    item.documentId ? loaders.hr.hrDocuments.load(item.documentId) : null,
  course: async (item, args, { loaders }) =>
    item.courseId ? loaders.hr.trainingCourses.load(item.courseId) : null,
};

const resolvers: ResolverMap = {
  InductionTemplateType: {
    jobs: async (template, args, { loaders }) =>
      (await loaders.hr.jobs.loadMany(template.jobIds ?? [])).filter(Boolean),
    usedCount: async template => countInductionTemplateUses(template._id),
  },

  InductionTemplateItemType: itemLinks,
  InductionItemType: itemLinks,

  Query: {
    allInductionTemplates: async () =>
      InductionTemplates.find({}, { sort: { name: 1 } }).fetchAsync(),
    employeeInduction: async (obj, { personId }) => getEmployeeInduction(personId),
  },

  Mutation: {
    createInductionTemplate: async (obj, values, { user }) => createInductionTemplate(values, user),
    updateInductionTemplate: async (obj, { _id, ...values }, { user }) =>
      updateInductionTemplate(_id, values, user),
    removeInductionTemplate: async (obj, { _id }, { user }) => removeInductionTemplate(_id, user),

    startInduction: async (obj, { personId, templateId, startedOn }, { user }) =>
      startInduction(personId, templateId, startedOn, user),
    completeInductionItem: async (obj, { _id, itemId, completedOn, remarks }, { user }) =>
      completeInductionItem(_id, itemId, completedOn, remarks, user),
    reopenInductionItem: async (obj, { _id, itemId }, { user }) =>
      reopenInductionItem(_id, itemId, user),
  },
};

export default resolvers;
