import { KarkunFileOwnerType } from 'meteor/idreesia-common/constants/hr/karkun-qms';
import {
  Duties,
  KarkunCompetences,
  KarkunCompetencies,
} from 'meteor/idreesia-common/server/collections/hr';
import {
  getHrKarkunQmsSettings,
  updateHrKarkunQmsSettings,
} from 'meteor/idreesia-common/server/business-logic/admin/system-settings';
import {
  countKarkunCompetencyUses,
  createKarkunCompetency,
  removeKarkunCompetency,
  setDutyRequirements,
  updateKarkunCompetency,
} from 'meteor/idreesia-common/server/business-logic/hr-karkuns/karkun-competencies';
import {
  getDutyCompetenceWarnings,
  getKarkunCompetenceGaps,
  getKarkunRecordStatus,
  getKarkunSkillsMatrix,
  recordKarkunCompetence,
  removeKarkunCompetence,
  searchKarkunExpiringCompetences,
  updateKarkunCompetence,
  verifyKarkunCompetence,
} from 'meteor/idreesia-common/server/business-logic/hr-karkuns/karkun-competences';
import { countKarkunFiles } from 'meteor/idreesia-common/server/business-logic/hr-karkuns/karkun-files';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const loadDuties = async (dutyIds: string[] | null | undefined) =>
  dutyIds?.length
    ? Duties.find({ _id: { $in: dutyIds } }, { sort: { name: 1 } }).fetchAsync()
    : [];

const resolvers: ResolverMap = {
  HrKarkunCompetencyType: {
    usedCount: async competency => countKarkunCompetencyUses(competency._id),
  },

  HrKarkunDutyRequirementType: {
    competency: async (requirement, args, { loaders }) =>
      loaders.hr.karkunCompetencies.load(requirement.competencyId),
  },

  HrKarkunCompetenceType: {
    competency: async (record, args, { loaders }) =>
      loaders.hr.karkunCompetencies.load(record.competencyId),
    person: async (record, args, { loaders }) => loaders.common.people.load(record.personId),
    status: async record => getKarkunRecordStatus(record),
    fileCount: async record =>
      (await countKarkunFiles(KarkunFileOwnerType.COMPETENCE, [record._id])).get(record._id) ??
      0,
  },

  HrKarkunCompetenceCellType: {
    competency: async (cell, args, { loaders }) =>
      loaders.hr.karkunCompetencies.load(cell.competencyId),
    duties: async cell => loadDuties(cell.dutyIds),
  },

  HrKarkunSkillsMatrixRowType: {
    person: async (row, args, { loaders }) => loaders.common.people.load(row.personId),
    duties: async row => loadDuties(row.dutyIds),
  },

  HrKarkunDutyCompetenceIssueType: {
    competency: async (issue, args, { loaders }) =>
      loaders.hr.karkunCompetencies.load(issue.competencyId),
  },

  Query: {
    allHrKarkunCompetencies: async () =>
      KarkunCompetencies.find({}, { sort: { name: 1 } }).fetchAsync(),
    hrKarkunCompetencesByPersonId: async (obj, { personId }) =>
      KarkunCompetences.find(
        { personId },
        { sort: { isCurrent: -1, achievedOn: -1, createdAt: -1 } }
      ).fetchAsync(),
    hrKarkunCompetenceGaps: async (obj, { personId }) => getKarkunCompetenceGaps(personId),
    hrKarkunSkillsMatrix: async (obj, { dutyIds, teamId }) =>
      getKarkunSkillsMatrix({ dutyIds, teamId }),
    pagedHrKarkunExpiringCompetences: async (obj, filter) =>
      searchKarkunExpiringCompetences(filter),
    hrKarkunDutyCompetenceWarnings: async (obj, { dutyId, karkunIds }) =>
      getDutyCompetenceWarnings(dutyId, karkunIds),
    hrKarkunQmsSettings: async () => getHrKarkunQmsSettings(),
  },

  Mutation: {
    createHrKarkunCompetency: async (obj, values, { user }) =>
      createKarkunCompetency(values, user),
    updateHrKarkunCompetency: async (obj, { _id, ...values }, { user }) =>
      updateKarkunCompetency(_id, values, user),
    removeHrKarkunCompetency: async (obj, { _id }, { user }) =>
      removeKarkunCompetency(_id, user),
    setHrKarkunDutyRequirements: async (obj, { dutyId, requirements }, { user }) =>
      setDutyRequirements(dutyId, requirements, user),

    recordHrKarkunCompetence: async (obj, values, { user }) =>
      recordKarkunCompetence(values, user),
    updateHrKarkunCompetence: async (obj, { _id, ...values }, { user }) =>
      updateKarkunCompetence(_id, values, user),
    verifyHrKarkunCompetence: async (obj, { _id }, { user }) =>
      verifyKarkunCompetence(_id, user),
    removeHrKarkunCompetence: async (obj, { _id }, { user }) =>
      removeKarkunCompetence(_id, user),

    updateHrKarkunQmsSettings: async (obj, values, { user }) =>
      updateHrKarkunQmsSettings(values, user),
  },
};

export default resolvers;
