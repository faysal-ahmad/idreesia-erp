import {
  KarkunTrainingCourses,
  KarkunTrainingSessions,
} from 'meteor/idreesia-common/server/collections/hr';
import {
  addKarkunTrainingAttendees,
  cancelKarkunTrainingSession,
  completeKarkunTrainingSession,
  countKarkunTrainingCourseUses,
  createKarkunTrainingCourse,
  createKarkunTrainingSession,
  getKarkunTrainingNeeds,
  removeKarkunTrainingAttendee,
  removeKarkunTrainingCourse,
  searchKarkunTrainingSessions,
  updateKarkunTrainingCourse,
  updateKarkunTrainingSession,
} from 'meteor/idreesia-common/server/business-logic/hr-karkuns/karkun-training';
import { searchHrPickerKarkuns } from 'meteor/idreesia-common/server/business-logic/hr-common/picker-karkuns';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  HrKarkunTrainingCourseType: {
    usedCount: async course => countKarkunTrainingCourseUses(course._id),
  },

  HrKarkunTrainingCourseCompetencyType: {
    competency: async (link, args, { loaders }) =>
      loaders.hr.karkunCompetencies.load(link.competencyId),
  },

  HrKarkunTrainingAttendeeType: {
    person: async (attendee, args, { loaders }) => loaders.common.people.load(attendee.personId),
  },

  HrKarkunTrainingSessionType: {
    course: async (session, args, { loaders }) =>
      loaders.hr.karkunTrainingCourses.load(session.courseId),
    trainer: async (session, args, { loaders }) =>
      session.trainerPersonId ? loaders.common.people.load(session.trainerPersonId) : null,
    attendeeCount: async session => (session.attendees ?? []).length,
  },

  HrKarkunTrainingNeedType: {
    course: async (need, args, { loaders }) =>
      loaders.hr.karkunTrainingCourses.load(need.courseId),
  },

  HrKarkunTrainingNeedPersonType: {
    person: async (needPerson, args, { loaders }) =>
      loaders.common.people.load(needPerson.personId),
    competencies: async (needPerson, args, { loaders }) =>
      loaders.hr.karkunCompetencies.loadMany(needPerson.competencyIds),
  },

  Query: {
    allHrKarkunTrainingCourses: async () =>
      KarkunTrainingCourses.find({}, { sort: { title: 1 } }).fetchAsync(),
    pagedHrKarkunTrainingSessions: async (obj, filter) => searchKarkunTrainingSessions(filter),
    hrKarkunTrainingSessionById: async (obj, { _id }) =>
      KarkunTrainingSessions.findOneAsync(_id),
    hrKarkunTrainingSessionsByPersonId: async (obj, { personId }) =>
      KarkunTrainingSessions.find(
        { 'attendees.personId': personId },
        { sort: { scheduledOn: -1 } }
      ).fetchAsync(),
    hrKarkunTrainingNeeds: async (obj, { dutyId }) => getKarkunTrainingNeeds({ dutyId }),
    pagedHrKarkunTrainingKarkuns: async (obj, args) => searchHrPickerKarkuns(args),
    pagedHrKarkunTrainingTrainers: async (obj, args) => searchHrPickerKarkuns(args),
  },

  Mutation: {
    createHrKarkunTrainingCourse: async (obj, values, { user }) =>
      createKarkunTrainingCourse(values, user),
    updateHrKarkunTrainingCourse: async (obj, { _id, ...values }, { user }) =>
      updateKarkunTrainingCourse(_id, values, user),
    removeHrKarkunTrainingCourse: async (obj, { _id }, { user }) =>
      removeKarkunTrainingCourse(_id, user),

    createHrKarkunTrainingSession: async (obj, values, { user }) =>
      createKarkunTrainingSession(values, user),
    updateHrKarkunTrainingSession: async (obj, { _id, version, ...values }, { user }) =>
      updateKarkunTrainingSession(_id, version, values, user),
    addHrKarkunTrainingAttendees: async (obj, { _id, personIds }, { user }) =>
      addKarkunTrainingAttendees(_id, personIds, user),
    removeHrKarkunTrainingAttendee: async (obj, { _id, personId }, { user }) =>
      removeKarkunTrainingAttendee(_id, personId, user),
    completeHrKarkunTrainingSession: async (obj, { _id, version, results }, { user }) =>
      completeKarkunTrainingSession(_id, version, results, user),
    cancelHrKarkunTrainingSession: async (obj, { _id, cancellationReason }, { user }) =>
      cancelKarkunTrainingSession(_id, cancellationReason, user),
  },
};

export default resolvers;
