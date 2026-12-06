import gql from 'graphql-tag';

export default gql`
type HrKarkunTrainingCourseCompetencyType {
  competencyId: String
  # The level passing the course gives.
  level: Int

  competency: HrKarkunCompetencyType
}

input HrKarkunTrainingCourseCompetencyInput {
  competencyId: String!
  level: Int!
}

type HrKarkunTrainingCourseType {
  _id: String
  title: String
  description: String
  competencies: [HrKarkunTrainingCourseCompetencyType]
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

type HrKarkunTrainingAttendeeType {
  personId: String
  # present or absent, once the session is completed.
  attendance: String
  # pass, fail or n/a
  result: String
  score: Float
  remarks: String

  person: PersonType
}

input HrKarkunTrainingAttendeeResultInput {
  personId: String!
  attendance: String!
  result: String
  score: Float
  remarks: String
}

type HrKarkunTrainingSessionType {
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
  attendees: [HrKarkunTrainingAttendeeType]
  completedAt: String
  completedBy: String
  cancelledAt: String
  cancelledBy: String
  cancellationReason: String
  version: Int

  course: HrKarkunTrainingCourseType
  trainer: PersonType
  attendeeCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type PagedHrKarkunTrainingSessionType {
  totalResults: Int
  data: [HrKarkunTrainingSessionType]
}

type HrKarkunTrainingNeedPersonType {
  personId: String
  competencyIds: [String]

  person: PersonType
  competencies: [HrKarkunCompetencyType]
}

# The karkuns whose gaps a course would close.
type HrKarkunTrainingNeedType {
  courseId: String
  people: [HrKarkunTrainingNeedPersonType]

  course: HrKarkunTrainingCourseType
}

extend type Query {
  allHrKarkunTrainingCourses: [HrKarkunTrainingCourseType]
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_TRAINING, HR_MANAGE_KARKUNS_SETUP_DATA])

  pagedHrKarkunTrainingSessions(
    statuses: [String]
    courseId: String
    fromDate: String
    toDate: String
    pageIndex: String
    pageSize: String
  ): PagedHrKarkunTrainingSessionType
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_TRAINING])
  hrKarkunTrainingSessionById(_id: String!): HrKarkunTrainingSessionType
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_TRAINING])
  # Every session the karkun was on, newest first.
  hrKarkunTrainingSessionsByPersonId(personId: String!): [HrKarkunTrainingSessionType]
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_COMPETENCE, HR_KARKUNS_MANAGE_TRAINING])
  # Empty dutyId means every duty that requires something.
  hrKarkunTrainingNeeds(dutyId: String): [HrKarkunTrainingNeedType]
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_TRAINING])

  # Karkuns of Multan, to add to a training session.
  pagedHrKarkunTrainingKarkuns(
    name: String
    cnicNumber: String
    phoneNumber: String
    pageIndex: String
    pageSize: String
  ): PagedPickerPersonType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_TRAINING])
  # Karkuns of Multan, to pick an internal trainer.
  pagedHrKarkunTrainingTrainers(
    name: String
    cnicNumber: String
    phoneNumber: String
    pageIndex: String
    pageSize: String
  ): PagedPickerPersonType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_TRAINING])
}

extend type Mutation {
  createHrKarkunTrainingCourse(
    title: String!
    description: String
    competencies: [HrKarkunTrainingCourseCompetencyInput]!
    durationHours: Float
    deliveryType: String!
    isActive: Boolean!
  ): HrKarkunTrainingCourseType
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS_SETUP_DATA])
  updateHrKarkunTrainingCourse(
    _id: String!
    title: String!
    description: String
    competencies: [HrKarkunTrainingCourseCompetencyInput]!
    durationHours: Float
    deliveryType: String!
    isActive: Boolean!
  ): HrKarkunTrainingCourseType
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS_SETUP_DATA])
  removeHrKarkunTrainingCourse(_id: String!): Int
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS_SETUP_DATA])

  createHrKarkunTrainingSession(
    courseId: String!
    title: String
    scheduledOn: String!
    endsOn: String
    trainerPersonId: String
    trainerName: String
    venue: String
    remarks: String
    attendeePersonIds: [String]
  ): HrKarkunTrainingSessionType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_TRAINING])
  updateHrKarkunTrainingSession(
    _id: String!
    version: Int!
    title: String
    scheduledOn: String!
    endsOn: String
    trainerPersonId: String
    trainerName: String
    venue: String
    remarks: String
  ): HrKarkunTrainingSessionType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_TRAINING])
  addHrKarkunTrainingAttendees(_id: String!, personIds: [String]!): HrKarkunTrainingSessionType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_TRAINING])
  removeHrKarkunTrainingAttendee(_id: String!, personId: String!): HrKarkunTrainingSessionType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_TRAINING])
  # Records every attendee's attendance and result; those who passed get the
  # course's competencies.
  completeHrKarkunTrainingSession(
    _id: String!
    version: Int!
    results: [HrKarkunTrainingAttendeeResultInput]!
  ): HrKarkunTrainingSessionType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_TRAINING])
  cancelHrKarkunTrainingSession(_id: String!, cancellationReason: String): HrKarkunTrainingSessionType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_TRAINING])
}
`;
