import gql from 'graphql-tag';

export default gql`
type TrainingCourseCompetencyType {
  competencyId: String
  # The level passing the course gives.
  level: Int

  competency: CompetencyType
}

input TrainingCourseCompetencyInput {
  competencyId: String!
  level: Int!
}

type TrainingCourseType {
  _id: String
  title: String
  description: String
  competencies: [TrainingCourseCompetencyType]
  durationHours: Float
  # internal or external
  deliveryType: String
  isActive: Boolean

  # Sessions of it; a course with sessions can't be deleted.
  usedCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type TrainingAttendeeType {
  personId: String
  # present or absent, once the session is completed.
  attendance: String
  # pass, fail or n/a
  result: String
  score: Float
  remarks: String
  # How well the training worked, rated 1 to 5 some time after the session.
  effectiveness: TrainingEffectivenessType

  person: HrEmployeeType
}

type TrainingEffectivenessType {
  rating: Int
  remarks: String
  evaluatedOn: String
  evaluatedBy: String
}

input TrainingAttendeeResultInput {
  personId: String!
  attendance: String!
  result: String
  score: Float
  remarks: String
}

type TrainingSessionType {
  _id: String
  courseId: String
  title: String
  scheduledOn: String
  endsOn: String
  trainerPersonId: String
  trainerName: String
  venue: String
  remarks: String
  # planned, completed or cancelled
  status: String
  attendees: [TrainingAttendeeType]
  completedAt: String
  completedBy: String
  cancelledAt: String
  cancelledBy: String
  cancellationReason: String
  version: Int

  course: TrainingCourseType
  trainer: HrEmployeeType
  attendeeCount: Int
  # When the effectiveness check falls due, once completed.
  effectivenessDueDate: String

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type PagedTrainingSessionType {
  totalResults: Int
  data: [TrainingSessionType]
}

type TrainingNeedPersonType {
  personId: String
  competencyIds: [String]
  # The latest reviewed appraisal that recommended the course.
  appraisalId: String

  person: HrEmployeeType
  competencies: [CompetencyType]
}

# The people whose gaps a course would close.
type TrainingNeedType {
  courseId: String
  people: [TrainingNeedPersonType]

  course: TrainingCourseType
}

extend type Query {
  allTrainingCourses: [TrainingCourseType]
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_TRAINING, HR_MANAGE_APPRAISALS, HR_MANAGE_EMPLOYEES_SETUP_DATA])

  pagedTrainingSessions(
    statuses: [String]
    courseId: String
    fromDate: String
    toDate: String
    # Completed sessions whose effectiveness check is due for someone.
    effectivenessDue: Boolean
    pageIndex: String
    pageSize: String
  ): PagedTrainingSessionType
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_TRAINING])
  trainingSessionById(_id: String!): TrainingSessionType
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_TRAINING])
  # Every session the person was on, newest first.
  trainingSessionsByPersonId(personId: String!): [TrainingSessionType]
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_COMPETENCE, HR_MANAGE_TRAINING])
  # Empty jobId means every job that requires something.
  trainingNeeds(jobId: String): [TrainingNeedType]
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_TRAINING])

  # Current employees, to add to a training session.
  pagedHrTrainingEmployees(
    name: String
    cnicNumber: String
    phoneNumber: String
    pageIndex: String
    pageSize: String
  ): PagedPickerPersonType
    @checkPermissions(permissions: [HR_MANAGE_TRAINING])
  # Karkuns of Multan, to pick an internal trainer.
  pagedHrTrainingTrainers(
    name: String
    cnicNumber: String
    phoneNumber: String
    pageIndex: String
    pageSize: String
  ): PagedPickerPersonType
    @checkPermissions(permissions: [HR_MANAGE_TRAINING])
}

extend type Mutation {
  createTrainingCourse(
    title: String!
    description: String
    competencies: [TrainingCourseCompetencyInput]!
    durationHours: Float
    deliveryType: String!
    isActive: Boolean!
  ): TrainingCourseType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES_SETUP_DATA])
  updateTrainingCourse(
    _id: String!
    title: String!
    description: String
    competencies: [TrainingCourseCompetencyInput]!
    durationHours: Float
    deliveryType: String!
    isActive: Boolean!
  ): TrainingCourseType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES_SETUP_DATA])
  removeTrainingCourse(_id: String!): Int
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES_SETUP_DATA])

  createTrainingSession(
    courseId: String!
    title: String
    scheduledOn: String!
    endsOn: String
    trainerPersonId: String
    trainerName: String
    venue: String
    remarks: String
    attendeePersonIds: [String]
  ): TrainingSessionType
    @checkPermissions(permissions: [HR_MANAGE_TRAINING])
  updateTrainingSession(
    _id: String!
    version: Int!
    title: String
    scheduledOn: String!
    endsOn: String
    trainerPersonId: String
    trainerName: String
    venue: String
    remarks: String
  ): TrainingSessionType
    @checkPermissions(permissions: [HR_MANAGE_TRAINING])
  addTrainingAttendees(_id: String!, personIds: [String]!): TrainingSessionType
    @checkPermissions(permissions: [HR_MANAGE_TRAINING])
  removeTrainingAttendee(_id: String!, personId: String!): TrainingSessionType
    @checkPermissions(permissions: [HR_MANAGE_TRAINING])
  # Records every attendee's attendance and result; those who passed get the
  # course's competencies.
  completeTrainingSession(
    _id: String!
    version: Int!
    results: [TrainingAttendeeResultInput]!
  ): TrainingSessionType
    @checkPermissions(permissions: [HR_MANAGE_TRAINING])
  cancelTrainingSession(_id: String!, cancellationReason: String): TrainingSessionType
    @checkPermissions(permissions: [HR_MANAGE_TRAINING])
  # How well the training worked for an attendee of a completed session.
  recordTrainingEffectiveness(
    _id: String!
    personId: String!
    rating: Int!
    remarks: String
    evaluatedOn: String
  ): TrainingSessionType
    @checkPermissions(permissions: [HR_MANAGE_TRAINING])
}
`;
