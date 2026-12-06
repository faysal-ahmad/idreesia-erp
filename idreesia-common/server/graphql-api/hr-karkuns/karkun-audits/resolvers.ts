import { Permissions } from 'meteor/idreesia-common/constants';
import { KarkunFileOwnerType } from 'meteor/idreesia-common/constants/hr/karkun-qms';
import {
  Duties,
  KarkunAuditChecklists,
  KarkunAudits,
} from 'meteor/idreesia-common/server/collections/hr';
import {
  cancelKarkunAudit,
  completeKarkunAudit,
  countKarkunAuditChecklistUses,
  createKarkunAudit,
  createKarkunAuditChecklist,
  raiseKarkunNcrFromAuditFinding,
  recordKarkunAuditFinding,
  removeKarkunAuditChecklist,
  runKarkunAuditAutoChecks,
  searchKarkunAudits,
  startKarkunAudit,
  updateKarkunAudit,
  updateKarkunAuditChecklist,
} from 'meteor/idreesia-common/server/business-logic/hr-karkuns/karkun-audits';
import { countKarkunFiles } from 'meteor/idreesia-common/server/business-logic/hr-karkuns/karkun-files';
import { getKarkunNcr } from 'meteor/idreesia-common/server/business-logic/hr-karkuns/karkun-ncrs';
import { searchHrPickerKarkuns } from 'meteor/idreesia-common/server/business-logic/hr-common/picker-karkuns';
import { hasOnePermission } from 'meteor/idreesia-common/server/graphql-api/security';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const canSeeRestricted = (user: Parameters<typeof hasOnePermission>[0]) =>
  hasOnePermission(user, [Permissions.HR_KARKUNS_VIEW_RESTRICTED_CAPA]);

const resolvers: ResolverMap = {
  HrKarkunAuditChecklistType: {
    usedCount: async checklist => countKarkunAuditChecklistUses(checklist._id),
  },

  HrKarkunAuditFindingType: {
    affectedPeople: async (finding, args, { loaders }) =>
      (await loaders.common.people.loadMany(finding.affectedPersonIds ?? [])).filter(Boolean),
    ncr: async (finding, args, { user }) =>
      finding.ncrId
        ? (await getKarkunNcr(finding.ncrId, { canSeeRestricted: canSeeRestricted(user) })) ?? null
        : null,
  },

  HrKarkunAuditType: {
    auditor: async (record, args, { loaders }) =>
      record.auditorPersonId ? loaders.common.people.load(record.auditorPersonId) : null,
    duties: async record =>
      record.dutyIds?.length
        ? Duties.find({ _id: { $in: record.dutyIds } }, { sort: { name: 1 } }).fetchAsync()
        : [],
    fileCount: async record =>
      (await countKarkunFiles(KarkunFileOwnerType.AUDIT, [record._id])).get(record._id) ?? 0,
  },

  Query: {
    allHrKarkunAuditChecklists: async () =>
      KarkunAuditChecklists.find({}, { sort: { name: 1 } }).fetchAsync(),
    pagedHrKarkunAudits: async (obj, filter) => searchKarkunAudits(filter),
    hrKarkunAuditById: async (obj, { _id }) => KarkunAudits.findOneAsync(_id),
    pagedHrKarkunAuditors: async (obj, args) => searchHrPickerKarkuns(args),
  },

  Mutation: {
    createHrKarkunAuditChecklist: async (obj, values, { user }) =>
      createKarkunAuditChecklist(values, user),
    updateHrKarkunAuditChecklist: async (obj, { _id, ...values }, { user }) =>
      updateKarkunAuditChecklist(_id, values, user),
    removeHrKarkunAuditChecklist: async (obj, { _id }, { user }) =>
      removeKarkunAuditChecklist(_id, user),

    createHrKarkunAudit: async (obj, { checklistId, ...values }, { user }) =>
      createKarkunAudit(checklistId, values, user),
    updateHrKarkunAudit: async (obj, { _id, version, ...values }, { user }) =>
      updateKarkunAudit(_id, version, values, user),
    startHrKarkunAudit: async (obj, { _id }, { user }) => startKarkunAudit(_id, user),
    recordHrKarkunAuditFinding: async (obj, { auditId, findingId, result, notes }, { user }) =>
      recordKarkunAuditFinding(auditId, findingId, result, notes, user),
    runHrKarkunAuditAutoChecks: async (obj, { _id }, { user }) =>
      runKarkunAuditAutoChecks(_id, user),
    raiseHrKarkunNcrFromAuditFinding: async (
      obj,
      { auditId, findingId, severity, description },
      { user }
    ) =>
      raiseKarkunNcrFromAuditFinding(
        auditId,
        findingId,
        { severity, description },
        { canSeeRestricted: canSeeRestricted(user) },
        user
      ),
    completeHrKarkunAudit: async (obj, { _id }, { user }) => completeKarkunAudit(_id, user),
    cancelHrKarkunAudit: async (obj, { _id, cancellationReason }, { user }) =>
      cancelKarkunAudit(_id, cancellationReason, user),
  },
};

export default resolvers;
