import { SecurityFileOwnerType } from 'meteor/idreesia-common/constants/security/incidents';
import { SecurityInspectionResult } from 'meteor/idreesia-common/constants/security/qms';
import { getSecurityIncident } from 'meteor/idreesia-common/server/business-logic/security/incidents';
import {
  allSecurityInspectionChecklists,
  cancelSecurityInspection,
  completeSecurityInspection,
  countSecurityInspectionChecklistUses,
  createSecurityInspection,
  createSecurityInspectionChecklist,
  getSecurityInspection,
  raiseSecurityIncidentFromInspectionFinding,
  recordSecurityInspectionFinding,
  removeSecurityInspectionChecklist,
  searchSecurityInspections,
  startSecurityInspection,
  updateSecurityInspection,
  updateSecurityInspectionChecklist,
} from 'meteor/idreesia-common/server/business-logic/security/inspections';
import { countSecurityFiles } from 'meteor/idreesia-common/server/business-logic/security/security-files';

import { canViewIncidents, incidentAccessOf } from '../incident/access';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  SecurityInspectionChecklistType: {
    usageCount: async checklist => countSecurityInspectionChecklistUses(checklist._id),
  },

  SecurityInspectionFindingType: {
    incident: async (finding, args, { user }) =>
      finding.incidentId && canViewIncidents(user)
        ? getSecurityIncident(finding.incidentId, incidentAccessOf(user))
        : null,
  },

  SecurityInspectionType: {
    inspector: async (inspection, args, { loaders }) =>
      inspection.inspectorPersonId ? loaders.common.people.load(inspection.inspectorPersonId) : null,
    booth: async (inspection, args, { loaders }) =>
      inspection.boothId ? loaders.security.booths.load(inspection.boothId) : null,
    area: async (inspection, args, { loaders }) =>
      inspection.areaId ? loaders.security.areas.load(inspection.areaId) : null,
    event: async (inspection, args, { loaders }) =>
      inspection.eventId ? loaders.security.events.load(inspection.eventId) : null,
    failedCount: inspection =>
      (inspection.findings ?? []).filter(
        (finding: { result?: string }) => finding.result === SecurityInspectionResult.FAIL
      ).length,
    fileCount: async inspection =>
      (await countSecurityFiles(SecurityFileOwnerType.INSPECTION, [inspection._id])).get(
        inspection._id
      ) ?? 0,
  },

  Query: {
    allSecurityInspectionChecklists: async () => allSecurityInspectionChecklists(),
    pagedSecurityInspections: async (obj, filter) => searchSecurityInspections(filter),
    securityInspectionById: async (obj, { _id }) => getSecurityInspection(_id),
  },

  Mutation: {
    createSecurityInspectionChecklist: async (obj, values, { user }) =>
      createSecurityInspectionChecklist(values, user),
    updateSecurityInspectionChecklist: async (obj, { _id, ...values }, { user }) =>
      updateSecurityInspectionChecklist(_id, values, user),
    removeSecurityInspectionChecklist: async (obj, { _id }, { user }) =>
      removeSecurityInspectionChecklist(_id, user),
    createSecurityInspection: async (obj, { checklistId, ...values }, { user }) =>
      createSecurityInspection(checklistId, values, user),
    updateSecurityInspection: async (obj, { _id, version, ...values }, { user }) =>
      updateSecurityInspection(_id, version, values, user),
    startSecurityInspection: async (obj, { _id }, { user }) => startSecurityInspection(_id, user),
    recordSecurityInspectionFinding: async (obj, { inspectionId, findingId, result, notes }, { user }) =>
      recordSecurityInspectionFinding(inspectionId, findingId, result, notes, user),
    completeSecurityInspection: async (obj, { _id }, { user }) =>
      completeSecurityInspection(_id, user),
    cancelSecurityInspection: async (obj, { _id, reason }, { user }) =>
      cancelSecurityInspection(_id, reason, user),
    raiseSecurityIncidentFromInspectionFinding: async (
      obj,
      { inspectionId, findingId, ...values },
      { user }
    ) =>
      raiseSecurityIncidentFromInspectionFinding(
        inspectionId,
        findingId,
        values,
        incidentAccessOf(user),
        user
      ),
  },
};

export default resolvers;
