import { getKarkunServiceRecord } from 'meteor/idreesia-common/server/business-logic/hr-karkuns/karkun-service-record';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  HrKarkunServiceRecordType: {
    person: async (record, args, { loaders }) => loaders.common.people.load(record.personId),
  },

  HrKarkunServiceTeamType: {
    duty: async (team, args, { loaders }) => loaders.hr.duties.load(team.dutyId),
    location: async (team, args, { loaders }) =>
      team.locationId ? loaders.hr.dutyLocations.load(team.locationId) : null,
    shift: async (team, args, { loaders }) =>
      team.shiftId ? loaders.hr.dutyShifts.load(team.shiftId) : null,
  },

  Query: {
    hrKarkunServiceRecord: async (obj, { personId }) => getKarkunServiceRecord(personId),
  },
};

export default resolvers;
