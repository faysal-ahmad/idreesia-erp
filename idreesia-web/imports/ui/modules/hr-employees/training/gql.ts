import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AddTrainingAttendeesMutation,
  AddTrainingAttendeesMutationVariables,
  AllTrainingCoursesQuery,
  AllTrainingCoursesQueryVariables,
  CancelTrainingSessionMutation,
  CancelTrainingSessionMutationVariables,
  CompleteTrainingSessionMutation,
  RecordTrainingEffectivenessMutation,
  RecordTrainingEffectivenessMutationVariables,
  CompleteTrainingSessionMutationVariables,
  CreateTrainingCourseMutation,
  CreateTrainingCourseMutationVariables,
  CreateTrainingSessionMutation,
  CreateTrainingSessionMutationVariables,
  PagedHrTrainingEmployeesQuery,
  PagedHrTrainingTrainersQuery,
  PagedTrainingSessionsQuery,
  PagedTrainingSessionsQueryVariables,
  RemoveTrainingAttendeeMutation,
  RemoveTrainingAttendeeMutationVariables,
  RemoveTrainingCourseMutation,
  RemoveTrainingCourseMutationVariables,
  TrainingNeedsQuery,
  TrainingNeedsQueryVariables,
  TrainingSessionByIdQuery,
  TrainingSessionByIdQueryVariables,
  TrainingSessionsByPersonIdQuery,
  TrainingSessionsByPersonIdQueryVariables,
  UpdateTrainingCourseMutation,
  UpdateTrainingCourseMutationVariables,
  UpdateTrainingSessionMutation,
  UpdateTrainingSessionMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

import {
  PICKER_PERSON_FIELDS,
  type PersonSearchSource,
} from '/imports/ui/modules/helpers/controls/person-picker';

// ---------------------------------------------------------------------------
// Courses
// ---------------------------------------------------------------------------

const COURSE_FIELDS = gql`
  fragment TrainingCourseFields on TrainingCourseType {
    _id
    title
    description
    competencies {
      competencyId
      level
      competency {
        _id
        name
        isActive
      }
    }
    durationHours
    deliveryType
    isActive
    usedCount
    createdAt
    createdBy
    updatedAt
    updatedBy
  }
`;

export const ALL_TRAINING_COURSES: TypedDocumentNode<
  AllTrainingCoursesQuery,
  AllTrainingCoursesQueryVariables
> = gql`
  query allTrainingCourses {
    allTrainingCourses {
      ...TrainingCourseFields
    }
  }
  ${COURSE_FIELDS}
`;

export const CREATE_TRAINING_COURSE: TypedDocumentNode<
  CreateTrainingCourseMutation,
  CreateTrainingCourseMutationVariables
> = gql`
  mutation createTrainingCourse(
    $title: String!
    $description: String
    $competencies: [TrainingCourseCompetencyInput]!
    $durationHours: Float
    $deliveryType: String!
    $isActive: Boolean!
  ) {
    createTrainingCourse(
      title: $title
      description: $description
      competencies: $competencies
      durationHours: $durationHours
      deliveryType: $deliveryType
      isActive: $isActive
    ) {
      ...TrainingCourseFields
    }
  }
  ${COURSE_FIELDS}
`;

export const UPDATE_TRAINING_COURSE: TypedDocumentNode<
  UpdateTrainingCourseMutation,
  UpdateTrainingCourseMutationVariables
> = gql`
  mutation updateTrainingCourse(
    $_id: String!
    $title: String!
    $description: String
    $competencies: [TrainingCourseCompetencyInput]!
    $durationHours: Float
    $deliveryType: String!
    $isActive: Boolean!
  ) {
    updateTrainingCourse(
      _id: $_id
      title: $title
      description: $description
      competencies: $competencies
      durationHours: $durationHours
      deliveryType: $deliveryType
      isActive: $isActive
    ) {
      ...TrainingCourseFields
    }
  }
  ${COURSE_FIELDS}
`;

export const REMOVE_TRAINING_COURSE: TypedDocumentNode<
  RemoveTrainingCourseMutation,
  RemoveTrainingCourseMutationVariables
> = gql`
  mutation removeTrainingCourse($_id: String!) {
    removeTrainingCourse(_id: $_id)
  }
`;

// ---------------------------------------------------------------------------
// Sessions
// ---------------------------------------------------------------------------

const SESSION_SUMMARY_FIELDS = gql`
  fragment TrainingSessionSummaryFields on TrainingSessionType {
    _id
    courseId
    title
    scheduledOn
    endsOn
    trainerPersonId
    trainerName
    venue
    status
    attendeeCount
    effectivenessDueDate
    version
    course {
      _id
      title
    }
    trainer {
      _id
      sharedData {
        name
      }
    }
  }
`;

export const PAGED_TRAINING_SESSIONS: TypedDocumentNode<
  PagedTrainingSessionsQuery,
  PagedTrainingSessionsQueryVariables
> = gql`
  query pagedTrainingSessions(
    $statuses: [String]
    $courseId: String
    $fromDate: String
    $toDate: String
    $effectivenessDue: Boolean
    $pageIndex: String
    $pageSize: String
  ) {
    pagedTrainingSessions(
      statuses: $statuses
      courseId: $courseId
      fromDate: $fromDate
      toDate: $toDate
      effectivenessDue: $effectivenessDue
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        ...TrainingSessionSummaryFields
      }
    }
  }
  ${SESSION_SUMMARY_FIELDS}
`;

const SESSION_FIELDS = gql`
  fragment TrainingSessionFields on TrainingSessionType {
    ...TrainingSessionSummaryFields
    remarks
    completedAt
    completedBy
    cancelledAt
    cancelledBy
    cancellationReason
    createdAt
    createdBy
    updatedAt
    updatedBy
    course {
      _id
      title
      competencies {
        competencyId
        level
        competency {
          _id
          name
        }
      }
    }
    attendees {
      personId
      attendance
      result
      score
      remarks
      effectiveness {
        rating
        remarks
        evaluatedOn
        evaluatedBy
      }
      person {
        _id
        sharedData {
          name
          imageUrl
          imageThumbnailUrl
        }
        employeeData {
          job {
            _id
            name
          }
        }
      }
    }
  }
  ${SESSION_SUMMARY_FIELDS}
`;

export const TRAINING_SESSION_BY_ID: TypedDocumentNode<
  TrainingSessionByIdQuery,
  TrainingSessionByIdQueryVariables
> = gql`
  query trainingSessionById($_id: String!) {
    trainingSessionById(_id: $_id) {
      ...TrainingSessionFields
    }
  }
  ${SESSION_FIELDS}
`;

export const TRAINING_SESSIONS_BY_PERSON_ID: TypedDocumentNode<
  TrainingSessionsByPersonIdQuery,
  TrainingSessionsByPersonIdQueryVariables
> = gql`
  query trainingSessionsByPersonId($personId: String!) {
    trainingSessionsByPersonId(personId: $personId) {
      ...TrainingSessionSummaryFields
      attendees {
        personId
        attendance
        result
        score
      }
    }
  }
  ${SESSION_SUMMARY_FIELDS}
`;

export const CREATE_TRAINING_SESSION: TypedDocumentNode<
  CreateTrainingSessionMutation,
  CreateTrainingSessionMutationVariables
> = gql`
  mutation createTrainingSession(
    $courseId: String!
    $title: String
    $scheduledOn: String!
    $endsOn: String
    $trainerPersonId: String
    $trainerName: String
    $venue: String
    $remarks: String
    $attendeePersonIds: [String]
  ) {
    createTrainingSession(
      courseId: $courseId
      title: $title
      scheduledOn: $scheduledOn
      endsOn: $endsOn
      trainerPersonId: $trainerPersonId
      trainerName: $trainerName
      venue: $venue
      remarks: $remarks
      attendeePersonIds: $attendeePersonIds
    ) {
      ...TrainingSessionSummaryFields
    }
  }
  ${SESSION_SUMMARY_FIELDS}
`;

export const UPDATE_TRAINING_SESSION: TypedDocumentNode<
  UpdateTrainingSessionMutation,
  UpdateTrainingSessionMutationVariables
> = gql`
  mutation updateTrainingSession(
    $_id: String!
    $version: Int!
    $title: String
    $scheduledOn: String!
    $endsOn: String
    $trainerPersonId: String
    $trainerName: String
    $venue: String
    $remarks: String
  ) {
    updateTrainingSession(
      _id: $_id
      version: $version
      title: $title
      scheduledOn: $scheduledOn
      endsOn: $endsOn
      trainerPersonId: $trainerPersonId
      trainerName: $trainerName
      venue: $venue
      remarks: $remarks
    ) {
      ...TrainingSessionFields
    }
  }
  ${SESSION_FIELDS}
`;

export const ADD_TRAINING_ATTENDEES: TypedDocumentNode<
  AddTrainingAttendeesMutation,
  AddTrainingAttendeesMutationVariables
> = gql`
  mutation addTrainingAttendees($_id: String!, $personIds: [String]!) {
    addTrainingAttendees(_id: $_id, personIds: $personIds) {
      ...TrainingSessionFields
    }
  }
  ${SESSION_FIELDS}
`;

export const REMOVE_TRAINING_ATTENDEE: TypedDocumentNode<
  RemoveTrainingAttendeeMutation,
  RemoveTrainingAttendeeMutationVariables
> = gql`
  mutation removeTrainingAttendee($_id: String!, $personId: String!) {
    removeTrainingAttendee(_id: $_id, personId: $personId) {
      ...TrainingSessionFields
    }
  }
  ${SESSION_FIELDS}
`;

export const COMPLETE_TRAINING_SESSION: TypedDocumentNode<
  CompleteTrainingSessionMutation,
  CompleteTrainingSessionMutationVariables
> = gql`
  mutation completeTrainingSession(
    $_id: String!
    $version: Int!
    $results: [TrainingAttendeeResultInput]!
  ) {
    completeTrainingSession(_id: $_id, version: $version, results: $results) {
      ...TrainingSessionFields
    }
  }
  ${SESSION_FIELDS}
`;

export const CANCEL_TRAINING_SESSION: TypedDocumentNode<
  CancelTrainingSessionMutation,
  CancelTrainingSessionMutationVariables
> = gql`
  mutation cancelTrainingSession($_id: String!, $cancellationReason: String) {
    cancelTrainingSession(_id: $_id, cancellationReason: $cancellationReason) {
      ...TrainingSessionFields
    }
  }
  ${SESSION_FIELDS}
`;

export const RECORD_TRAINING_EFFECTIVENESS: TypedDocumentNode<
  RecordTrainingEffectivenessMutation,
  RecordTrainingEffectivenessMutationVariables
> = gql`
  mutation recordTrainingEffectiveness(
    $_id: String!
    $personId: String!
    $rating: Int!
    $remarks: String
    $evaluatedOn: String
  ) {
    recordTrainingEffectiveness(
      _id: $_id
      personId: $personId
      rating: $rating
      remarks: $remarks
      evaluatedOn: $evaluatedOn
    ) {
      ...TrainingSessionFields
    }
  }
  ${SESSION_FIELDS}
`;

// ---------------------------------------------------------------------------
// Training needs
// ---------------------------------------------------------------------------

export const TRAINING_NEEDS: TypedDocumentNode<
  TrainingNeedsQuery,
  TrainingNeedsQueryVariables
> = gql`
  query trainingNeeds($jobId: String) {
    trainingNeeds(jobId: $jobId) {
      courseId
      course {
        _id
        title
      }
      people {
        personId
        competencyIds
        appraisalId
        person {
          _id
          sharedData {
            name
          }
          employeeData {
            job {
              _id
              name
            }
          }
        }
        competencies {
          _id
          name
        }
      }
    }
  }
`;

// ---------------------------------------------------------------------------
// Pickers
// ---------------------------------------------------------------------------

const PAGED_HR_TRAINING_EMPLOYEES = gql`
  query pagedHrTrainingEmployees(
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedHrTrainingEmployees(
      name: $name
      cnicNumber: $cnicNumber
      phoneNumber: $phoneNumber
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        ...PickerPersonFields
      }
    }
  }
  ${PICKER_PERSON_FIELDS}
`;

/** Current employees, to add to a session. */
export const hrTrainingEmployeeSource: PersonSearchSource<PagedHrTrainingEmployeesQuery> = {
  query: PAGED_HR_TRAINING_EMPLOYEES,
  select: data => data.pagedHrTrainingEmployees,
  description: 'Showing current employees.',
};

const PAGED_HR_TRAINING_TRAINERS = gql`
  query pagedHrTrainingTrainers(
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedHrTrainingTrainers(
      name: $name
      cnicNumber: $cnicNumber
      phoneNumber: $phoneNumber
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        ...PickerPersonFields
      }
    }
  }
  ${PICKER_PERSON_FIELDS}
`;

/** Karkuns of Multan, to pick an internal trainer. */
export const hrTrainingTrainerSource: PersonSearchSource<PagedHrTrainingTrainersQuery> = {
  query: PAGED_HR_TRAINING_TRAINERS,
  select: data => data.pagedHrTrainingTrainers,
  description: 'Showing karkuns of Multan.',
};

/** Queries to refetch after a session changes. */
export const TRAINING_REFETCH_QUERIES = [
  'pagedTrainingSessions',
  'trainingSessionById',
  'trainingSessionsByPersonId',
  'trainingNeeds',
  'employeeCompetencesByPersonId',
  'competenceGaps',
  'skillsMatrix',
  'pagedExpiringCompetences',
];
