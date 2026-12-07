import { HrFileOwnerType } from 'meteor/idreesia-common/constants/hr/qms';
import { Appraisals, AppraisalTemplates } from 'meteor/idreesia-common/server/collections/hr';
import {
  cancelAppraisal,
  closeAppraisal,
  countAppraisalTemplateUses,
  createAppraisal,
  createAppraisalTemplate,
  getProbationAppraisal,
  recordAppraisalAcknowledgement,
  removeAppraisalTemplate,
  returnAppraisal,
  reviewAppraisal,
  searchAppraisals,
  submitAppraisal,
  updateAppraisal,
  updateAppraisalTemplate,
} from 'meteor/idreesia-common/server/business-logic/hr-employees/appraisals';
import { countHrFiles } from 'meteor/idreesia-common/server/business-logic/hr-employees/hr-files';
import {
  searchHrCurrentEmployees,
  searchHrPickerKarkuns,
} from 'meteor/idreesia-common/server/business-logic/hr-common/picker-karkuns';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  AppraisalTemplateType: {
    usedCount: async template => countAppraisalTemplateUses(template._id),
  },

  HrAppraisalType: {
    person: async (appraisal, args, { loaders }) => loaders.common.people.load(appraisal.personId),
    reviewer: async (appraisal, args, { loaders }) =>
      appraisal.reviewerPersonId ? loaders.common.people.load(appraisal.reviewerPersonId) : null,
    recommendedCourses: async (appraisal, args, { loaders }) =>
      (await loaders.hr.trainingCourses.loadMany(appraisal.recommendedCourseIds ?? [])).filter(Boolean),
    fileCount: async appraisal =>
      (await countHrFiles(HrFileOwnerType.APPRAISAL, [appraisal._id])).get(appraisal._id) ?? 0,
  },

  Query: {
    allAppraisalTemplates: async () =>
      AppraisalTemplates.find({}, { sort: { name: 1 } }).fetchAsync(),
    pagedAppraisals: async (obj, filter) => searchAppraisals(filter),
    appraisalById: async (obj, { _id }) => Appraisals.findOneAsync(_id),
    appraisalsByPersonId: async (obj, { personId }) =>
      Appraisals.find({ personId }, { sort: { periodTo: -1, createdAt: -1 } }).fetchAsync(),
    probationAppraisal: async (obj, { personId }) => getProbationAppraisal(personId),
    pagedAppraisalEmployees: async (obj, args) => searchHrCurrentEmployees(args),
    pagedAppraisalReviewers: async (obj, args) => searchHrPickerKarkuns(args),
  },

  Mutation: {
    createAppraisalTemplate: async (obj, values, { user }) => createAppraisalTemplate(values, user),
    updateAppraisalTemplate: async (obj, { _id, ...values }, { user }) =>
      updateAppraisalTemplate(_id, values, user),
    removeAppraisalTemplate: async (obj, { _id }, { user }) => removeAppraisalTemplate(_id, user),

    createAppraisal: async (obj, values, { user }) => createAppraisal(values, user),
    updateAppraisal: async (obj, { _id, version, ...values }, { user }) =>
      updateAppraisal(_id, version, values, user),
    submitAppraisal: async (obj, { _id }, { user }) => submitAppraisal(_id, user),
    returnAppraisal: async (obj, { _id, returnReason }, { user }) =>
      returnAppraisal(_id, returnReason, user),
    reviewAppraisal: async (obj, { _id, reviewerComments }, { user }) =>
      reviewAppraisal(_id, reviewerComments, user),
    recordAppraisalAcknowledgement: async (obj, { _id, acknowledgedOn, employeeComments }, { user }) =>
      recordAppraisalAcknowledgement(_id, acknowledgedOn, employeeComments, user),
    closeAppraisal: async (obj, { _id }, { user }) => closeAppraisal(_id, user),
    cancelAppraisal: async (obj, { _id, cancellationReason }, { user }) =>
      cancelAppraisal(_id, cancellationReason, user),
  },
};

export default resolvers;
