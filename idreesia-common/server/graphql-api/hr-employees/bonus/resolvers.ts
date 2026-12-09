import {
  Bonuses,
  BonusRuns,
  BonusTypes,
} from 'meteor/idreesia-common/server/collections/hr';
import {
  addBonusLine,
  approveBonusRun,
  cancelBonusRun,
  countBonusTypeUses,
  createBonusRun,
  createBonusType,
  markBonusRunPaid,
  payBonusLineSeparately,
  regenerateBonusRun,
  removeBonusLine,
  removeBonusType,
  returnBonusRun,
  searchBonusRuns,
  submitBonusRun,
  updateBonusLine,
  updateBonusRun,
  updateBonusType,
  withdrawBonusRun,
} from 'meteor/idreesia-common/server/business-logic/hr-employees/bonuses';
import { searchHrCurrentEmployees } from 'meteor/idreesia-common/server/business-logic/hr-common/picker-karkuns';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  BonusTypeType: {
    usedCount: async bonusType => countBonusTypeUses(bonusType._id),
  },

  BonusRunType: {
    bonusType: async (run, args, { loaders }) => loaders.hr.bonusTypes.load(run.bonusTypeId),
    employees: async (run, args, { loaders }) =>
      (await loaders.hr.bonusRunTotals.load(run._id)).employees,
    total: async (run, args, { loaders }) =>
      (await loaders.hr.bonusRunTotals.load(run._id)).total,
    lines: async run => Bonuses.find({ runId: run._id }).fetchAsync(),
  },

  BonusLineType: {
    person: async (line, args, { loaders }) => loaders.common.people.load(line.personId),
    job: async (line, args, { loaders }) =>
      line.jobId ? loaders.hr.jobs.load(line.jobId) : null,
    run: async (line, args, { loaders }) => loaders.hr.bonusRuns.load(line.runId),
  },

  Query: {
    allBonusTypes: async () => BonusTypes.find({}, { sort: { name: 1 } }).fetchAsync(),
    pagedBonusRuns: async (obj, filter) => searchBonusRuns(filter),
    bonusRunById: async (obj, { _id }) => BonusRuns.findOneAsync(_id),
    bonusLinesByPersonId: async (obj, { personId }) =>
      Bonuses.find({ personId }, { sort: { createdAt: -1 } }).fetchAsync(),
    pagedHrBonusEmployees: async (obj, args) => searchHrCurrentEmployees(args),
  },

  Mutation: {
    createBonusType: async (obj, values, { user }) => createBonusType(values, user),
    updateBonusType: async (obj, { _id, ...values }, { user }) =>
      updateBonusType(_id, values, user),
    removeBonusType: async (obj, { _id }, { user }) => removeBonusType(_id, user),

    createBonusRun: async (obj, values, { user }) => createBonusRun(values, user),
    updateBonusRun: async (obj, { _id, version, ...values }, { user }) =>
      updateBonusRun(_id, version, values, user),
    regenerateBonusRun: async (obj, { _id, version }, { user }) =>
      regenerateBonusRun(_id, version, user),
    addBonusLine: async (obj, { runId, personId, ...values }, { user }) =>
      addBonusLine(runId, personId, values, user),
    updateBonusLine: async (obj, { _id, ...values }, { user }) =>
      updateBonusLine(_id, values, user),
    removeBonusLine: async (obj, { _id }, { user }) => removeBonusLine(_id, user),
    submitBonusRun: async (obj, { _id }, { user }) => submitBonusRun(_id, user),
    withdrawBonusRun: async (obj, { _id }, { user }) => withdrawBonusRun(_id, user),
    returnBonusRun: async (obj, { _id, returnReason }, { user }) =>
      returnBonusRun(_id, returnReason, user),
    approveBonusRun: async (obj, { _id }, { user }) => approveBonusRun(_id, user),
    markBonusRunPaid: async (obj, { _id, paidOn }, { user }) =>
      markBonusRunPaid(_id, paidOn, user),
    payBonusLineSeparately: async (obj, { _id, paidOn }, { user }) =>
      payBonusLineSeparately(_id, paidOn, user),
    cancelBonusRun: async (obj, { _id }, { user }) => cancelBonusRun(_id, user),
  },
};

export default resolvers;
