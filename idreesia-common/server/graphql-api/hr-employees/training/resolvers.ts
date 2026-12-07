import {
  TrainingCourses,
  TrainingSessions,
} from 'meteor/idreesia-common/server/collections/hr';
import { getHrQmsSettings } from 'meteor/idreesia-common/server/business-logic/admin/system-settings';
import {
  addTrainingAttendees,
  cancelTrainingSession,
  completeTrainingSession,
  countTrainingCourseUses,
  createTrainingCourse,
  createTrainingSession,
  getEffectivenessDueDate,
  getTrainingNeeds,
  recordTrainingEffectiveness,
  removeTrainingAttendee,
  removeTrainingCourse,
  searchTrainingSessions,
  updateTrainingCourse,
  updateTrainingSession,
} from 'meteor/idreesia-common/server/business-logic/hr-employees/training';
import {
  searchHrCurrentEmployees,
  searchHrPickerKarkuns,
} from 'meteor/idreesia-common/server/business-logic/hr-common/picker-karkuns';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  TrainingCourseType: {
    usedCount: async course => countTrainingCourseUses(course._id),
  },

  TrainingCourseCompetencyType: {
    competency: async (link, args, { loaders }) => loaders.hr.competencies.load(link.competencyId),
  },

  TrainingAttendeeType: {
    person: async (attendee, args, { loaders }) => loaders.common.people.load(attendee.personId),
  },

  TrainingSessionType: {
    course: async (session, args, { loaders }) => loaders.hr.trainingCourses.load(session.courseId),
    trainer: async (session, args, { loaders }) =>
      session.trainerPersonId ? loaders.common.people.load(session.trainerPersonId) : null,
    attendeeCount: async session => (session.attendees ?? []).length,
    effectivenessDueDate: async session =>
      getEffectivenessDueDate(session, (await getHrQmsSettings()).trainingEffectivenessDays),
  },

  TrainingNeedType: {
    course: async (need, args, { loaders }) => loaders.hr.trainingCourses.load(need.courseId),
  },

  TrainingNeedPersonType: {
    person: async (needPerson, args, { loaders }) => loaders.common.people.load(needPerson.personId),
    competencies: async (needPerson, args, { loaders }) =>
      loaders.hr.competencies.loadMany(needPerson.competencyIds),
  },

  Query: {
    allTrainingCourses: async () => TrainingCourses.find({}, { sort: { title: 1 } }).fetchAsync(),
    pagedTrainingSessions: async (obj, filter) => searchTrainingSessions(filter),
    trainingSessionById: async (obj, { _id }) => TrainingSessions.findOneAsync(_id),
    trainingSessionsByPersonId: async (obj, { personId }) =>
      TrainingSessions.find(
        { 'attendees.personId': personId },
        { sort: { scheduledOn: -1 } }
      ).fetchAsync(),
    trainingNeeds: async (obj, { jobId }) => getTrainingNeeds({ jobId }),
    pagedHrTrainingEmployees: async (obj, args) => searchHrCurrentEmployees(args),
    pagedHrTrainingTrainers: async (obj, args) => searchHrPickerKarkuns(args),
  },

  Mutation: {
    createTrainingCourse: async (obj, values, { user }) => createTrainingCourse(values, user),
    updateTrainingCourse: async (obj, { _id, ...values }, { user }) =>
      updateTrainingCourse(_id, values, user),
    removeTrainingCourse: async (obj, { _id }, { user }) => removeTrainingCourse(_id, user),

    createTrainingSession: async (obj, values, { user }) => createTrainingSession(values, user),
    updateTrainingSession: async (obj, { _id, version, ...values }, { user }) =>
      updateTrainingSession(_id, version, values, user),
    addTrainingAttendees: async (obj, { _id, personIds }, { user }) =>
      addTrainingAttendees(_id, personIds, user),
    removeTrainingAttendee: async (obj, { _id, personId }, { user }) =>
      removeTrainingAttendee(_id, personId, user),
    completeTrainingSession: async (obj, { _id, version, results }, { user }) =>
      completeTrainingSession(_id, version, results, user),
    cancelTrainingSession: async (obj, { _id, cancellationReason }, { user }) =>
      cancelTrainingSession(_id, cancellationReason, user),
    recordTrainingEffectiveness: async (obj, { _id, personId, ...values }, { user }) =>
      recordTrainingEffectiveness(_id, personId, values, user),
  },
};

export default resolvers;
