import { Permissions } from 'meteor/idreesia-common/constants';
import { HrFileOwnerType } from 'meteor/idreesia-common/constants/hr/qms';
import { AuditChecklists, HrAudits } from 'meteor/idreesia-common/server/collections/hr';
import {
  cancelHrAudit,
  completeHrAudit,
  countAuditChecklistUses,
  createAuditChecklist,
  createHrAudit,
  raiseNcrFromAuditFinding,
  recordAuditFinding,
  removeAuditChecklist,
  runAuditAutoChecks,
  searchHrAudits,
  startHrAudit,
  updateAuditChecklist,
  updateHrAudit,
} from 'meteor/idreesia-common/server/business-logic/hr-employees/audits';
import { countHrFiles } from 'meteor/idreesia-common/server/business-logic/hr-employees/hr-files';
import { getNcr } from 'meteor/idreesia-common/server/business-logic/hr-employees/ncrs';
import { searchHrPickerKarkuns } from 'meteor/idreesia-common/server/business-logic/hr-common/picker-karkuns';
import { hasOnePermission } from 'meteor/idreesia-common/server/graphql-api/security';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const canSeeRestricted = (user: Parameters<typeof hasOnePermission>[0]) =>
  hasOnePermission(user, [Permissions.HR_VIEW_RESTRICTED_CAPA]);

const resolvers: ResolverMap = {
  AuditChecklistType: {
    usedCount: async checklist => countAuditChecklistUses(checklist._id),
  },

  AuditFindingType: {
    affectedPeople: async (finding, args, { loaders }) =>
      (await loaders.common.people.loadMany(finding.affectedPersonIds ?? [])).filter(Boolean),
    ncr: async (finding, args, { user }) =>
      finding.ncrId ? getNcr(finding.ncrId, { canSeeRestricted: canSeeRestricted(user) }) : null,
  },

  HrAuditType: {
    auditor: async (record, args, { loaders }) =>
      record.auditorPersonId ? loaders.common.people.load(record.auditorPersonId) : null,
    jobs: async (record, args, { loaders }) =>
      (await loaders.hr.jobs.loadMany(record.jobIds ?? [])).filter(Boolean),
    fileCount: async record =>
      (await countHrFiles(HrFileOwnerType.AUDIT, [record._id])).get(record._id) ?? 0,
  },

  Query: {
    allAuditChecklists: async () => AuditChecklists.find({}, { sort: { name: 1 } }).fetchAsync(),
    pagedHrAudits: async (obj, filter) => searchHrAudits(filter),
    hrAuditById: async (obj, { _id }) => HrAudits.findOneAsync(_id),
    pagedHrAuditors: async (obj, args) => searchHrPickerKarkuns(args),
  },

  Mutation: {
    createAuditChecklist: async (obj, values, { user }) => createAuditChecklist(values, user),
    updateAuditChecklist: async (obj, { _id, ...values }, { user }) =>
      updateAuditChecklist(_id, values, user),
    removeAuditChecklist: async (obj, { _id }, { user }) => removeAuditChecklist(_id, user),

    createHrAudit: async (obj, { checklistId, ...values }, { user }) =>
      createHrAudit(checklistId, values, user),
    updateHrAudit: async (obj, { _id, version, ...values }, { user }) =>
      updateHrAudit(_id, version, values, user),
    startHrAudit: async (obj, { _id }, { user }) => startHrAudit(_id, user),
    recordAuditFinding: async (obj, { auditId, findingId, result, notes }, { user }) =>
      recordAuditFinding(auditId, findingId, result, notes, user),
    runAuditAutoChecks: async (obj, { _id }, { user }) => runAuditAutoChecks(_id, user),
    raiseNcrFromAuditFinding: async (obj, { auditId, findingId, severity, description }, { user }) =>
      raiseNcrFromAuditFinding(
        auditId,
        findingId,
        { severity, description },
        { canSeeRestricted: canSeeRestricted(user) },
        user
      ),
    completeHrAudit: async (obj, { _id }, { user }) => completeHrAudit(_id, user),
    cancelHrAudit: async (obj, { _id, cancellationReason }, { user }) =>
      cancelHrAudit(_id, cancellationReason, user),
  },
};

export default resolvers;
