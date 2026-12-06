import {
  Duties,
  KarkunInductions,
  KarkunInductionTemplates,
} from 'meteor/idreesia-common/server/collections/hr';
import {
  cancelKarkunInduction,
  completeKarkunInductionItem,
  countKarkunInductionTemplateUses,
  createKarkunInductionTemplate,
  getKarkunInduction,
  removeKarkunInductionTemplate,
  reopenKarkunInductionItem,
  startKarkunInduction,
  updateKarkunInductionTemplate,
} from 'meteor/idreesia-common/server/business-logic/hr-karkuns/karkun-inductions';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const itemLinks: ResolverMap = {
  document: async (item, args, { loaders }) =>
    item.documentId ? loaders.hr.karkunDocuments.load(item.documentId) : null,
  course: async (item, args, { loaders }) =>
    item.courseId ? loaders.hr.karkunTrainingCourses.load(item.courseId) : null,
};

const resolvers: ResolverMap = {
  HrKarkunInductionTemplateType: {
    duties: async template =>
      template.dutyIds?.length
        ? Duties.find({ _id: { $in: template.dutyIds } }, { sort: { name: 1 } }).fetchAsync()
        : [],
    usedCount: async template => countKarkunInductionTemplateUses(template._id),
  },

  HrKarkunInductionTemplateItemType: itemLinks,
  HrKarkunInductionItemType: itemLinks,

  HrKarkunInductionType: {
    person: async (induction, args, { loaders }) => loaders.common.people.load(induction.personId),
  },

  Query: {
    allHrKarkunInductionTemplates: async () =>
      KarkunInductionTemplates.find({}, { sort: { name: 1 } }).fetchAsync(),
    hrKarkunInduction: async (obj, { personId }) => getKarkunInduction(personId),
    hrKarkunInductionsByPersonId: async (obj, { personId }) =>
      KarkunInductions.find(
        { personId },
        { sort: { startedOn: -1, createdAt: -1 } }
      ).fetchAsync(),
  },

  Mutation: {
    createHrKarkunInductionTemplate: async (obj, values, { user }) =>
      createKarkunInductionTemplate(values, user),
    updateHrKarkunInductionTemplate: async (obj, { _id, ...values }, { user }) =>
      updateKarkunInductionTemplate(_id, values, user),
    removeHrKarkunInductionTemplate: async (obj, { _id }, { user }) =>
      removeKarkunInductionTemplate(_id, user),

    startHrKarkunInduction: async (obj, { personId, templateId, startedOn }, { user }) =>
      startKarkunInduction(personId, templateId, startedOn, user),
    completeHrKarkunInductionItem: async (
      obj,
      { _id, version, itemId, completedOn, remarks },
      { user }
    ) => completeKarkunInductionItem(_id, version, itemId, completedOn, remarks, user),
    reopenHrKarkunInductionItem: async (obj, { _id, version, itemId }, { user }) =>
      reopenKarkunInductionItem(_id, version, itemId, user),
    cancelHrKarkunInduction: async (obj, { _id }, { user }) => cancelKarkunInduction(_id, user),
  },
};

export default resolvers;
