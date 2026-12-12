import { endOfDay } from 'date-fns';

import { KarkunDocumentStatus } from 'meteor/idreesia-common/constants/hr/karkun-qms';
import {
  Duties,
  KarkunDocumentRevisions,
  KarkunDocuments,
  Teams,
} from 'meteor/idreesia-common/server/collections/hr';
import {
  approveKarkunDocumentRevision,
  createKarkunDocument,
  createKarkunDocumentRevision,
  getKarkunDocumentAcknowledgementStatus,
  getKarkunDocumentAcknowledgementSummary,
  getPersonKarkunDocuments,
  listKarkunDocumentAssignments,
  markKarkunDocumentObsolete,
  reactivateKarkunDocument,
  recordKarkunDocumentAcknowledgements,
  recordKarkunDocumentReview,
  removeKarkunDocumentAcknowledgement,
  returnKarkunDocumentRevision,
  saveKarkunDocumentRevisionContent,
  searchKarkunDocuments,
  setKarkunDocumentAssignments,
  submitKarkunDocumentRevision,
  updateKarkunDocument,
  updateKarkunDocumentRevision,
  withdrawKarkunDocumentRevision,
} from 'meteor/idreesia-common/server/business-logic/hr-karkuns/karkun-documents';
import { searchHrPickerKarkuns } from 'meteor/idreesia-common/server/business-logic/hr-common/picker-karkuns';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  HrKarkunDocumentType: {
    owner: async (document, args, { loaders }) =>
      document.ownerPersonId ? loaders.common.people.load(document.ownerPersonId) : null,
    currentRevision: async document =>
      document.currentRevisionId
        ? KarkunDocumentRevisions.findOneAsync(document.currentRevisionId)
        : null,
    isReviewDue: async document =>
      !!document.reviewDueDate && document.reviewDueDate <= endOfDay(new Date()),
    revisions: async document =>
      KarkunDocumentRevisions.find(
        { documentId: document._id },
        { sort: { revisionNo: -1 } }
      ).fetchAsync(),
    assignments: async document => listKarkunDocumentAssignments(document._id),
    audienceCount: async document =>
      (await getKarkunDocumentAcknowledgementSummary(document)).audienceCount,
    acknowledgedCount: async document =>
      (await getKarkunDocumentAcknowledgementSummary(document)).acknowledgedCount,
  },

  HrKarkunDocumentRevisionType: {
    hasContent: async revision => !!revision.englishContent,
    hasUrduContent: async revision => !!revision.urduContent,
    document: async revision => KarkunDocuments.findOneAsync(revision.documentId),
  },

  HrKarkunDocumentAssignmentType: {
    duty: async assignment =>
      assignment.targetType === 'duty' ? Duties.findOneAsync(assignment.targetId) : null,
    team: async assignment =>
      assignment.targetType === 'team' ? Teams.findOneAsync(assignment.targetId) : null,
    person: async (assignment, args, { loaders }) =>
      assignment.targetType === 'person' ? loaders.common.people.load(assignment.targetId) : null,
  },

  HrKarkunDocumentAudienceType: {
    person: async (row, args, { loaders }) => loaders.common.people.load(row.personId),
  },

  PersonHrKarkunDocumentType: {
    document: async (row, args, { loaders }) =>
      row.document ?? loaders.hr.karkunDocuments.load(row.documentId),
  },

  Query: {
    pagedHrKarkunDocuments: async (obj, filter) => searchKarkunDocuments(filter),
    allHrKarkunDocuments: async () =>
      KarkunDocuments.find(
        { status: KarkunDocumentStatus.ACTIVE },
        { sort: { documentNo: 1 } }
      ).fetchAsync(),
    hrKarkunDocumentById: async (obj, { _id }) => KarkunDocuments.findOneAsync(_id),
    hrKarkunDocumentRevisionById: async (obj, { _id }) => KarkunDocumentRevisions.findOneAsync(_id),
    hrKarkunDocumentAcknowledgementStatus: async (obj, { documentId }) =>
      getKarkunDocumentAcknowledgementStatus(documentId),
    hrKarkunDocumentsByPersonId: async (obj, { personId }) => getPersonKarkunDocuments(personId),
    allHrKarkunDocumentDuties: async () =>
      Duties.find({ isMehfilDuty: { $ne: true } }, { sort: { name: 1 } }).fetchAsync(),
    allHrKarkunDocumentTeams: async () => Teams.find({}, { sort: { name: 1 } }).fetchAsync(),
    pagedHrKarkunDocumentKarkuns: async (obj, args) => searchHrPickerKarkuns(args),
    pagedHrKarkunDocumentOwners: async (obj, args) => searchHrPickerKarkuns(args),
  },

  Mutation: {
    createHrKarkunDocument: async (obj, values, { user }) => createKarkunDocument(values, user),
    updateHrKarkunDocument: async (obj, { _id, version, ...values }, { user }) =>
      updateKarkunDocument(_id, version, values, user),
    markHrKarkunDocumentObsolete: async (obj, { _id }, { user }) =>
      markKarkunDocumentObsolete(_id, user),
    reactivateHrKarkunDocument: async (obj, { _id }, { user }) =>
      reactivateKarkunDocument(_id, user),
    recordHrKarkunDocumentReview: async (obj, { _id, reviewedOn, remarks }, { user }) =>
      recordKarkunDocumentReview(_id, reviewedOn, remarks, user),

    createHrKarkunDocumentRevision: async (obj, { documentId, changeSummary }, { user }) =>
      createKarkunDocumentRevision(documentId, changeSummary, user),
    updateHrKarkunDocumentRevision: async (obj, { _id, changeSummary }, { user }) =>
      updateKarkunDocumentRevision(_id, changeSummary, user),
    saveHrKarkunDocumentRevisionContent: async (
      obj,
      { _id, version, englishContent, urduContent, inSync },
      { user }
    ) => saveKarkunDocumentRevisionContent(_id, version, englishContent, urduContent, user, !!inSync),
    submitHrKarkunDocumentRevision: async (obj, { _id, changeSummary }, { user }) =>
      submitKarkunDocumentRevision(_id, user, changeSummary),
    withdrawHrKarkunDocumentRevision: async (obj, { _id }, { user }) =>
      withdrawKarkunDocumentRevision(_id, user),
    returnHrKarkunDocumentRevision: async (obj, { _id, returnReason }, { user }) =>
      returnKarkunDocumentRevision(_id, returnReason, user),
    approveHrKarkunDocumentRevision: async (obj, { _id, effectiveDate }, { user }) =>
      approveKarkunDocumentRevision(_id, effectiveDate, user),

    setHrKarkunDocumentAssignments: async (
      obj,
      { documentId, dutyIds, teamIds, personIds },
      { user }
    ) => {
      await setKarkunDocumentAssignments(documentId, { dutyIds, teamIds, personIds }, user);
      return KarkunDocuments.findOneAsync(documentId);
    },
    recordHrKarkunDocumentAcknowledgements: async (
      obj,
      { documentId, personIds, acknowledgedOn },
      { user }
    ) => recordKarkunDocumentAcknowledgements(documentId, personIds, acknowledgedOn, user),
    removeHrKarkunDocumentAcknowledgement: async (obj, { _id }, { user }) =>
      removeKarkunDocumentAcknowledgement(_id, user),
  },
};

export default resolvers;
