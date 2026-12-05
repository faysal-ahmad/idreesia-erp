import { HrFileOwnerType } from 'meteor/idreesia-common/constants/hr/qms';
import {
  Competencies,
  EmployeeCompetences,
} from 'meteor/idreesia-common/server/collections/hr';
import {
  getHrQmsSettings,
  updateHrQmsSettings,
} from 'meteor/idreesia-common/server/business-logic/admin/system-settings';
import {
  countCompetencyUses,
  createCompetency,
  removeCompetency,
  updateCompetency,
} from 'meteor/idreesia-common/server/business-logic/hr-employees/competencies';
import {
  getCompetenceGaps,
  getRecordStatus,
  getSkillsMatrix,
  recordCompetence,
  removeCompetence,
  searchExpiringCompetences,
  updateCompetence,
  verifyCompetence,
} from 'meteor/idreesia-common/server/business-logic/hr-employees/employee-competences';
import { countHrFiles } from 'meteor/idreesia-common/server/business-logic/hr-employees/hr-files';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  CompetencyType: {
    usedCount: async competency => countCompetencyUses(competency._id),
  },

  EmployeeCompetenceType: {
    competency: async (record, args, { loaders }) =>
      loaders.hr.competencies.load(record.competencyId),
    person: async (record, args, { loaders }) => loaders.common.people.load(record.personId),
    status: async record => getRecordStatus(record),
    fileCount: async record =>
      (await countHrFiles(HrFileOwnerType.COMPETENCE, [record._id])).get(record._id) ?? 0,
  },

  CompetenceCellType: {
    competency: async (cell, args, { loaders }) => loaders.hr.competencies.load(cell.competencyId),
  },

  SkillsMatrixRowType: {
    person: async (row, args, { loaders }) => loaders.common.people.load(row.personId),
    job: async (row, args, { loaders }) => loaders.hr.jobs.load(row.jobId),
  },

  Query: {
    allCompetencies: async () => Competencies.find({}, { sort: { name: 1 } }).fetchAsync(),
    employeeCompetencesByPersonId: async (obj, { personId }) =>
      EmployeeCompetences.find(
        { personId },
        { sort: { isCurrent: -1, achievedOn: -1, createdAt: -1 } }
      ).fetchAsync(),
    competenceGaps: async (obj, { personId }) => getCompetenceGaps(personId),
    skillsMatrix: async (obj, { jobIds }) => getSkillsMatrix({ jobIds }),
    pagedExpiringCompetences: async (obj, filter) => searchExpiringCompetences(filter),
    hrQmsSettings: async () => getHrQmsSettings(),
  },

  Mutation: {
    createCompetency: async (obj, values, { user }) => createCompetency(values, user),
    updateCompetency: async (obj, { _id, ...values }, { user }) =>
      updateCompetency(_id, values, user),
    removeCompetency: async (obj, { _id }, { user }) => removeCompetency(_id, user),

    recordCompetence: async (obj, values, { user }) => recordCompetence(values, user),
    updateCompetence: async (obj, { _id, ...values }, { user }) =>
      updateCompetence(_id, values, user),
    verifyCompetence: async (obj, { _id }, { user }) => verifyCompetence(_id, user),
    removeCompetence: async (obj, { _id }, { user }) => removeCompetence(_id, user),

    updateHrQmsSettings: async (obj, values, { user }) => updateHrQmsSettings(values, user),
  },
};

export default resolvers;
