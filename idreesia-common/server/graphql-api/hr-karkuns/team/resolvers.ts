import {
  Duties,
  DutyLocations,
  DutyShifts,
  Teams,
} from 'meteor/idreesia-common/server/collections/hr';
import { getTeamAssignment } from 'meteor/idreesia-common/server/business-logic/hr-karkuns/duty-planning';
import {
  addTeamMember,
  createTeam,
  removeTeam,
  removeTeamMember,
  updateTeam,
  updateTeamMember,
  updateTeamMemberDays,
} from 'meteor/idreesia-common/server/business-logic/hr-karkuns/teams';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  TeamType: {
    duty: async team => {
      if (!team.dutyId) return null;
      return Duties.findOneAsync(team.dutyId);
    },
    assignment: async team => (await getTeamAssignment(team._id)) ?? null,
  },

  TeamAssignmentType: {
    location: async assignment => DutyLocations.findOneAsync(assignment.locationId),
    shift: async assignment => DutyShifts.findOneAsync(assignment.shiftId),
  },

  TeamMemberType: {
    karkun: async (member, args, { loaders }) => {
      if (!member.karkunId) return null;
      return loaders.common.people.load(member.karkunId);
    },
  },

  Query: {
    allTeams: async () => Teams.find({}).fetchAsync(),
  },

  Mutation: {
    createTeam: async (
      obj,
      { name, description, dutyId, locationId, shiftId },
      { user }
    ) => {
      const teamId = await createTeam(
        { name, description, dutyId, locationId, shiftId },
        user
      );
      return Teams.findOneAsync(teamId);
    },

    updateTeam: async (
      obj,
      { id, name, description, dutyId, locationId, shiftId },
      { user }
    ) => {
      await updateTeam(
        id,
        { name, description, dutyId, locationId, shiftId },
        user
      );
      return Teams.findOneAsync(id);
    },

    removeTeam: async (obj, { _id }) => removeTeam(_id),

    addTeamMember: async (obj, { teamId, karkunId, daysOfWeek }) => {
      await addTeamMember(teamId, karkunId, daysOfWeek);
      return Teams.findOneAsync(teamId);
    },

    updateTeamMemberDays: async (obj, { teamId, karkunId, daysOfWeek }) => {
      await updateTeamMemberDays(teamId, karkunId, daysOfWeek);
      return Teams.findOneAsync(teamId);
    },

    removeTeamMember: async (obj, { teamId, karkunId }) => {
      await removeTeamMember(teamId, karkunId);
      return Teams.findOneAsync(teamId);
    },

    addTeamCoordinator: async (obj, { teamId, karkunId }) => {
      await updateTeamMember(teamId, karkunId, {
        $set: { 'members.$.isCoordinator': true },
      });

      return Teams.findOneAsync(teamId);
    },

    removeTeamCoordinator: async (obj, { teamId, karkunId }) => {
      await updateTeamMember(teamId, karkunId, {
        $unset: { 'members.$.isCoordinator': '' },
      });

      return Teams.findOneAsync(teamId);
    },
  },
};

export default resolvers;
