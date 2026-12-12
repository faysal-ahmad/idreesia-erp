import { endOfDay } from 'date-fns';

import {
  HrDocumentRevisions,
  HrDocuments,
} from 'meteor/idreesia-common/server/collections/hr';
import { HrDocumentStatus } from 'meteor/idreesia-common/constants/hr/qms';
import {
  approveHrDocumentRevision,
  countPendingHrDocumentRevisions,
  createHrDocument,
  createHrDocumentRevision,
  getHrDocumentAcknowledgementStatus,
  getHrDocumentAcknowledgementSummary,
  getHrDocumentAssignments,
  getPersonHrDocuments,
  markHrDocumentObsolete,
  reactivateHrDocument,
  recordHrDocumentAcknowledgements,
  recordHrDocumentReview,
  removeHrDocumentAcknowledgement,
  returnHrDocumentRevision,
  saveHrDocumentRevisionContent,
  searchHrDocuments,
  searchPendingHrDocumentRevisions,
  setHrDocumentAssignments,
  submitHrDocumentRevision,
  updateHrDocument,
  updateHrDocumentRevision,
  withdrawHrDocumentRevision,
} from 'meteor/idreesia-common/server/business-logic/hr-employees/documents';
import {
  searchHrCurrentEmployees,
  searchHrPickerKarkuns,
} from 'meteor/idreesia-common/server/business-logic/hr-common/picker-karkuns';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  HrDocumentType: {
    owner: async (document, args, { loaders }) =>
      document.ownerPersonId ? loaders.common.people.load(document.ownerPersonId) : null,
    currentRevision: async document =>
      document.currentRevisionId ? HrDocumentRevisions.findOneAsync(document.currentRevisionId) : null,
    isReviewDue: async document =>
      !!document.reviewDueDate && document.reviewDueDate <= endOfDay(new Date()),
    revisions: async document =>
      HrDocumentRevisions.find({ documentId: document._id }, { sort: { revisionNo: -1 } }).fetchAsync(),
    assignedJobs: async (document, args, { loaders }) => {
      const { jobIds } = await getHrDocumentAssignments(document._id);
      return (await loaders.hr.jobs.loadMany(jobIds)).filter(Boolean);
    },
    assignedPeople: async (document, args, { loaders }) => {
      const { personIds } = await getHrDocumentAssignments(document._id);
      return (await loaders.common.people.loadMany(personIds)).filter(Boolean);
    },
    audienceCount: async document =>
      (await getHrDocumentAcknowledgementSummary(document)).audienceCount,
    acknowledgedCount: async document =>
      (await getHrDocumentAcknowledgementSummary(document)).acknowledgedCount,
  },

  HrDocumentRevisionType: {
    hasContent: async revision => !!revision.englishContent,
    hasUrduContent: async revision => !!revision.urduContent,
    document: async (revision, args, { loaders }) => loaders.hr.hrDocuments.load(revision.documentId),
  },

  HrDocumentAudienceType: {
    person: async (row, args, { loaders }) => loaders.common.people.load(row.personId),
  },

  PersonHrDocumentType: {
    document: async (row, args, { loaders }) => row.document ?? loaders.hr.hrDocuments.load(row.documentId),
  },

  Query: {
    pagedHrDocuments: async (obj, filter) => searchHrDocuments(filter),
    hrDocumentRevisionById: async (obj, { _id }) => HrDocumentRevisions.findOneAsync(_id),
    pagedPendingHrDocumentRevisions: async (obj, filter) => searchPendingHrDocumentRevisions(filter),
    hrDocumentRevisionsPendingCounts: async () => countPendingHrDocumentRevisions(),
    allHrDocuments: async () =>
      HrDocuments.find({ status: HrDocumentStatus.ACTIVE }, { sort: { documentNo: 1 } }).fetchAsync(),
    hrDocumentById: async (obj, { _id }) => HrDocuments.findOneAsync(_id),
    hrDocumentAcknowledgementStatus: async (obj, { documentId }) =>
      getHrDocumentAcknowledgementStatus(documentId),
    hrDocumentsByPersonId: async (obj, { personId }) => getPersonHrDocuments(personId),
    pagedHrDocumentEmployees: async (obj, args) => searchHrCurrentEmployees(args),
    pagedHrDocumentOwners: async (obj, args) => searchHrPickerKarkuns(args),
  },

  Mutation: {
    createHrDocument: async (obj, values, { user }) => createHrDocument(values, user),
    updateHrDocument: async (obj, { _id, version, ...values }, { user }) =>
      updateHrDocument(_id, version, values, user),
    markHrDocumentObsolete: async (obj, { _id }, { user }) => markHrDocumentObsolete(_id, user),
    reactivateHrDocument: async (obj, { _id }, { user }) => reactivateHrDocument(_id, user),
    recordHrDocumentReview: async (obj, { _id, reviewedOn, remarks }, { user }) =>
      recordHrDocumentReview(_id, reviewedOn, remarks, user),

    createHrDocumentRevision: async (obj, { documentId, changeSummary }, { user }) =>
      createHrDocumentRevision(documentId, changeSummary, user),
    updateHrDocumentRevision: async (obj, { _id, changeSummary }, { user }) =>
      updateHrDocumentRevision(_id, changeSummary, user),
    saveHrDocumentRevisionContent: async (
      obj,
      { _id, version, englishContent, urduContent, inSync },
      { user }
    ) => saveHrDocumentRevisionContent(_id, version, englishContent, urduContent, user, !!inSync),
    submitHrDocumentRevision: async (obj, { _id, changeSummary }, { user }) =>
      submitHrDocumentRevision(_id, user, changeSummary),
    withdrawHrDocumentRevision: async (obj, { _id }, { user }) =>
      withdrawHrDocumentRevision(_id, user),
    returnHrDocumentRevision: async (obj, { _id, returnReason }, { user }) =>
      returnHrDocumentRevision(_id, returnReason, user),
    approveHrDocumentRevision: async (obj, { _id, effectiveDate }, { user }) =>
      approveHrDocumentRevision(_id, effectiveDate, user),

    setHrDocumentAssignments: async (obj, { documentId, jobIds, personIds }, { user }) => {
      await setHrDocumentAssignments(documentId, jobIds, personIds, user);
      return HrDocuments.findOneAsync(documentId);
    },
    recordHrDocumentAcknowledgements: async (obj, { documentId, personIds, acknowledgedOn }, { user }) =>
      recordHrDocumentAcknowledgements(documentId, personIds, acknowledgedOn, user),
    removeHrDocumentAcknowledgement: async (obj, { _id }, { user }) =>
      removeHrDocumentAcknowledgement(_id, user),
  },
};

export default resolvers;
