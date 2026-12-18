import { startOfDay } from 'date-fns';

import { SecurityFileOwnerType } from 'meteor/idreesia-common/constants/security/incidents';
import {
  addSecurityIncidentAction,
  addSecurityIncidentPerson,
  addSecurityIncidentTimelineEntry,
  cancelSecurityIncident,
  closeSecurityIncident,
  closeSecurityIncidentWithoutAction,
  completeSecurityIncidentAction,
  countSecurityIncidentOverdueActions,
  createSecurityIncident,
  getSecurityIncident,
  markSecurityIncidentImplemented,
  planSecurityIncidentActions,
  removeSecurityIncidentAction,
  removeSecurityIncidentPerson,
  reopenSecurityIncident,
  searchSecurityIncidentPeople,
  searchSecurityIncidents,
  startSecurityIncidentInvestigation,
  updateSecurityIncident,
  updateSecurityIncidentAction,
  updateSecurityIncidentInvestigation,
  updateSecurityIncidentPerson,
  verifySecurityIncident,
} from 'meteor/idreesia-common/server/business-logic/security/incidents';
import {
  getSecurityRisk,
  securityRiskOptions,
} from 'meteor/idreesia-common/server/business-logic/security/risks';
import { countSecurityFiles } from 'meteor/idreesia-common/server/business-logic/security/security-files';

import { incidentAccessOf as accessOf } from './access';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  SecurityIncidentType: {
    category: async (incident, args, { loaders }) =>
      loaders.security.incidentCategories.load(incident.categoryId),
    event: async (incident, args, { loaders }) =>
      incident.eventId ? loaders.security.events.load(incident.eventId) : null,
    booth: async (incident, args, { loaders }) =>
      incident.boothId ? loaders.security.booths.load(incident.boothId) : null,
    area: async (incident, args, { loaders }) =>
      incident.areaId ? loaders.security.areas.load(incident.areaId) : null,
    investigator: async (incident, args, { loaders }) =>
      incident.investigatorPersonId
        ? loaders.common.people.load(incident.investigatorPersonId)
        : null,
    risk: async incident => (incident.riskId ? getSecurityRisk(incident.riskId) : null),
    overdueActionCount: async incident => countSecurityIncidentOverdueActions(incident),
    fileCount: async incident =>
      (await countSecurityFiles(SecurityFileOwnerType.INCIDENT, [incident._id])).get(
        incident._id
      ) ?? 0,
  },

  SecurityIncidentPersonType: {
    person: async (entry, args, { loaders }) =>
      entry.personId ? loaders.common.people.load(entry.personId) : null,
  },

  SecurityIncidentActionType: {
    owner: async (action, args, { loaders }) =>
      action.ownerPersonId ? loaders.common.people.load(action.ownerPersonId) : null,
    isOverdue: async action => !action.completedOn && action.dueDate < startOfDay(new Date()),
  },

  Query: {
    pagedSecurityIncidents: async (obj, filter, { user }) =>
      searchSecurityIncidents(filter, accessOf(user)),
    securityIncidentById: async (obj, { _id }, { user }) =>
      getSecurityIncident(_id, accessOf(user)),
    securityIncidentRiskOptions: async (obj, { eventId, text }) =>
      securityRiskOptions(eventId, text),
    pagedSecurityIncidentPeople: async (obj, args) => searchSecurityIncidentPeople(args),
  },

  Mutation: {
    createSecurityIncident: async (obj, values, { user }) =>
      createSecurityIncident(values, accessOf(user), user),
    updateSecurityIncident: async (obj, { _id, version, ...values }, { user }) =>
      updateSecurityIncident(_id, version, values, accessOf(user), user),

    addSecurityIncidentTimelineEntry: async (obj, { incidentId, text, at }, { user }) =>
      addSecurityIncidentTimelineEntry(incidentId, text, at, accessOf(user), user),

    addSecurityIncidentPerson: async (obj, { incidentId, ...values }, { user }) =>
      addSecurityIncidentPerson(incidentId, values, accessOf(user), user),
    updateSecurityIncidentPerson: async (obj, { incidentId, entryId, ...values }, { user }) =>
      updateSecurityIncidentPerson(incidentId, entryId, values, accessOf(user), user),
    removeSecurityIncidentPerson: async (obj, { incidentId, entryId }, { user }) =>
      removeSecurityIncidentPerson(incidentId, entryId, accessOf(user), user),

    updateSecurityIncidentInvestigation: async (obj, { _id, version, ...values }, { user }) =>
      updateSecurityIncidentInvestigation(_id, version, values, accessOf(user), user),

    addSecurityIncidentAction: async (obj, { incidentId, ...values }, { user }) =>
      addSecurityIncidentAction(incidentId, values, accessOf(user), user),
    updateSecurityIncidentAction: async (obj, { incidentId, actionId, ...values }, { user }) =>
      updateSecurityIncidentAction(incidentId, actionId, values, accessOf(user), user),
    removeSecurityIncidentAction: async (obj, { incidentId, actionId }, { user }) =>
      removeSecurityIncidentAction(incidentId, actionId, accessOf(user), user),
    completeSecurityIncidentAction: async (
      obj,
      { incidentId, actionId, completedOn, remarks },
      { user }
    ) =>
      completeSecurityIncidentAction(incidentId, actionId, completedOn, remarks, accessOf(user), user),

    startSecurityIncidentInvestigation: async (obj, { _id }, { user }) =>
      startSecurityIncidentInvestigation(_id, accessOf(user), user),
    planSecurityIncidentActions: async (obj, { _id }, { user }) =>
      planSecurityIncidentActions(_id, accessOf(user), user),
    markSecurityIncidentImplemented: async (obj, { _id }, { user }) =>
      markSecurityIncidentImplemented(_id, accessOf(user), user),
    verifySecurityIncident: async (obj, { _id, effective, verifiedOn, remarks }, { user }) =>
      verifySecurityIncident(_id, effective, verifiedOn, remarks, accessOf(user), user),
    closeSecurityIncident: async (obj, { _id }, { user }) =>
      closeSecurityIncident(_id, accessOf(user), user),
    closeSecurityIncidentWithoutAction: async (obj, { _id, reason }, { user }) =>
      closeSecurityIncidentWithoutAction(_id, reason, accessOf(user), user),
    cancelSecurityIncident: async (obj, { _id, cancellationReason }, { user }) =>
      cancelSecurityIncident(_id, cancellationReason, accessOf(user), user),
    reopenSecurityIncident: async (obj, { _id, reason }, { user }) =>
      reopenSecurityIncident(_id, reason, accessOf(user), user),
  },
};

export default resolvers;
