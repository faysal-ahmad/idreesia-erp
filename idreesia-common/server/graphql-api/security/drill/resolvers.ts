import { SecurityFileOwnerType } from 'meteor/idreesia-common/constants/security/incidents';
import {
  createSecurityDrill,
  getSecurityDrill,
  raiseSecurityIncidentFromDrill,
  searchSecurityDrills,
  updateSecurityDrill,
} from 'meteor/idreesia-common/server/business-logic/security/drills';
import { visibleSecurityIncidentSelector } from 'meteor/idreesia-common/server/business-logic/security/incidents';
import { SecurityIncidents } from 'meteor/idreesia-common/server/collections/security';
import { countSecurityFiles } from 'meteor/idreesia-common/server/business-logic/security/security-files';

import { canViewIncidents, incidentAccessOf } from '../incident/access';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  SecurityDrillType: {
    event: async (drill, args, { loaders }) =>
      drill.eventId ? loaders.security.events.load(drill.eventId) : null,
    area: async (drill, args, { loaders }) =>
      drill.areaId ? loaders.security.areas.load(drill.areaId) : null,
    coordinator: async (drill, args, { loaders }) =>
      drill.coordinatorPersonId ? loaders.common.people.load(drill.coordinatorPersonId) : null,
    incidents: async (drill, args, { user }) => {
      if (!canViewIncidents(user)) return null;
      if (!drill.incidentIds?.length) return [];
      return SecurityIncidents.find(
        { _id: { $in: drill.incidentIds }, ...visibleSecurityIncidentSelector(incidentAccessOf(user)) },
        { sort: { occurredAt: -1 } }
      ).fetchAsync();
    },
    fileCount: async drill =>
      (await countSecurityFiles(SecurityFileOwnerType.DRILL, [drill._id])).get(drill._id) ?? 0,
  },

  Query: {
    pagedSecurityDrills: async (obj, filter) => searchSecurityDrills(filter),
    securityDrillById: async (obj, { _id }) => getSecurityDrill(_id),
  },

  Mutation: {
    createSecurityDrill: async (obj, values, { user }) => createSecurityDrill(values, user),
    updateSecurityDrill: async (obj, { _id, version, ...values }, { user }) =>
      updateSecurityDrill(_id, version, values, user),
    raiseSecurityIncidentFromDrill: async (obj, { drillId, ...values }, { user }) =>
      raiseSecurityIncidentFromDrill(drillId, values, incidentAccessOf(user), user),
  },
};

export default resolvers;
