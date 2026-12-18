import { SecurityFileOwnerType } from 'meteor/idreesia-common/constants/security';
import { searchSecurityIncidentPeople } from 'meteor/idreesia-common/server/business-logic/security/incidents';
import {
  checkSecurityRestrictions,
  createSecurityRestriction,
  getSecurityRestriction,
  getSecurityRestrictionOverrides,
  liftSecurityRestriction,
  searchSecurityRestrictions,
  securityRestrictionState,
  updateSecurityRestriction,
} from 'meteor/idreesia-common/server/business-logic/security/restrictions';
import { countSecurityFiles } from 'meteor/idreesia-common/server/business-logic/security/security-files';
import { visibleSecurityIncidentSelector } from 'meteor/idreesia-common/server/business-logic/security/incidents';
import { SecurityIncidents } from 'meteor/idreesia-common/server/collections/security';

import { canViewIncidents, incidentAccessOf } from '../incident/access';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  SecurityRestrictionType: {
    state: async restriction => securityRestrictionState(restriction),
    person: async (restriction, args, { loaders }) =>
      restriction.personId ? loaders.common.people.load(restriction.personId) : null,
    incidents: async (restriction, args, { user }) => {
      if (!restriction.incidentIds?.length || !canViewIncidents(user)) return [];
      return SecurityIncidents.find(
        {
          _id: { $in: restriction.incidentIds },
          ...visibleSecurityIncidentSelector(incidentAccessOf(user)),
        },
        { sort: { occurredAt: -1 } }
      ).fetchAsync();
    },
    fileCount: async restriction =>
      (await countSecurityFiles(SecurityFileOwnerType.RESTRICTION, [restriction._id])).get(
        restriction._id
      ) ?? 0,
  },

  SecurityRestrictionMatchType: {
    person: async (match, args, { loaders }) =>
      match.personId ? loaders.common.people.load(match.personId) : null,
  },

  SecurityRestrictionOverrideType: {
    booth: async (override, args, { loaders }) =>
      override.boothId ? loaders.security.booths.load(override.boothId) : null,
  },

  Query: {
    pagedSecurityRestrictions: async (obj, filter) => searchSecurityRestrictions(filter),
    securityRestrictionById: async (obj, { _id }) => getSecurityRestriction(_id),
    securityRestrictionOverrides: async (obj, { restrictionId }) =>
      getSecurityRestrictionOverrides(restrictionId),
    checkSecurityRestrictions: async (obj, { personId, cnicNumber, phoneNumbers }) =>
      checkSecurityRestrictions({ personId, cnicNumber, phoneNumbers }),
    pagedSecurityRestrictionPeople: async (obj, args) => searchSecurityIncidentPeople(args),
  },

  Mutation: {
    createSecurityRestriction: async (obj, values, { user }) =>
      createSecurityRestriction(values, incidentAccessOf(user), user),
    updateSecurityRestriction: async (obj, { _id, version, ...values }, { user }) =>
      updateSecurityRestriction(_id, version, values, incidentAccessOf(user), user),
    liftSecurityRestriction: async (obj, { _id, reason }, { user }) =>
      liftSecurityRestriction(_id, reason, user),
  },
};

export default resolvers;
