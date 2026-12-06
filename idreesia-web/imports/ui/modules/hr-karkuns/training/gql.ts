import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AddHrKarkunTrainingAttendeesMutation,
  AddHrKarkunTrainingAttendeesMutationVariables,
  AllHrKarkunTrainingCoursesQuery,
  AllHrKarkunTrainingCoursesQueryVariables,
  CancelHrKarkunTrainingSessionMutation,
  CancelHrKarkunTrainingSessionMutationVariables,
  CompleteHrKarkunTrainingSessionMutation,
  CompleteHrKarkunTrainingSessionMutationVariables,
  CreateHrKarkunTrainingCourseMutation,
  CreateHrKarkunTrainingCourseMutationVariables,
  CreateHrKarkunTrainingSessionMutation,
  CreateHrKarkunTrainingSessionMutationVariables,
  PagedHrKarkunTrainingKarkunsQuery,
  PagedHrKarkunTrainingTrainersQuery,
  PagedHrKarkunTrainingSessionsQuery,
  PagedHrKarkunTrainingSessionsQueryVariables,
  RemoveHrKarkunTrainingAttendeeMutation,
  RemoveHrKarkunTrainingAttendeeMutationVariables,
  RemoveHrKarkunTrainingCourseMutation,
  RemoveHrKarkunTrainingCourseMutationVariables,
  HrKarkunTrainingNeedsQuery,
  HrKarkunTrainingNeedsQueryVariables,
  HrKarkunTrainingSessionByIdQuery,
  HrKarkunTrainingSessionByIdQueryVariables,
  HrKarkunTrainingSessionsByPersonIdQuery,
  HrKarkunTrainingSessionsByPersonIdQueryVariables,
  UpdateHrKarkunTrainingCourseMutation,
  UpdateHrKarkunTrainingCourseMutationVariables,
  UpdateHrKarkunTrainingSessionMutation,
  UpdateHrKarkunTrainingSessionMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

import {
  PICKER_PERSON_FIELDS,
  type PersonSearchSource,
} from '/imports/ui/modules/helpers/controls/person-picker';

// ---------------------------------------------------------------------------
// Courses
// ---------------------------------------------------------------------------

const COURSE_FIELDS = gql`
  fragment HrKarkunTrainingCourseFields on HrKarkunTrainingCourseType {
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

export const ALL_HR_KARKUN_TRAINING_COURSES: TypedDocumentNode<
  AllHrKarkunTrainingCoursesQuery,
  AllHrKarkunTrainingCoursesQueryVariables
> = gql`
  query allHrKarkunTrainingCourses {
    allHrKarkunTrainingCourses {
      ...HrKarkunTrainingCourseFields
    }
  }
  ${COURSE_FIELDS}
`;

export const CREATE_HR_KARKUN_TRAINING_COURSE: TypedDocumentNode<
  CreateHrKarkunTrainingCourseMutation,
  CreateHrKarkunTrainingCourseMutationVariables
> = gql`
  mutation createHrKarkunTrainingCourse(
    $title: String!
    $description: String
    $competencies: [HrKarkunTrainingCourseCompetencyInput]!
    $durationHours: Float
    $deliveryType: String!
    $isActive: Boolean!
  ) {
    createHrKarkunTrainingCourse(
      title: $title
      description: $description
      competencies: $competencies
      durationHours: $durationHours
      deliveryType: $deliveryType
      isActive: $isActive
    ) {
      ...HrKarkunTrainingCourseFields
    }
  }
  ${COURSE_FIELDS}
`;

export const UPDATE_HR_KARKUN_TRAINING_COURSE: TypedDocumentNode<
  UpdateHrKarkunTrainingCourseMutation,
  UpdateHrKarkunTrainingCourseMutationVariables
> = gql`
  mutation updateHrKarkunTrainingCourse(
    $_id: String!
    $title: String!
    $description: String
    $competencies: [HrKarkunTrainingCourseCompetencyInput]!
    $durationHours: Float
    $deliveryType: String!
    $isActive: Boolean!
  ) {
    updateHrKarkunTrainingCourse(
      _id: $_id
      title: $title
      description: $description
      competencies: $competencies
      durationHours: $durationHours
      deliveryType: $deliveryType
      isActive: $isActive
    ) {
      ...HrKarkunTrainingCourseFields
    }
  }
  ${COURSE_FIELDS}
`;

export const REMOVE_HR_KARKUN_TRAINING_COURSE: TypedDocumentNode<
  RemoveHrKarkunTrainingCourseMutation,
  RemoveHrKarkunTrainingCourseMutationVariables
> = gql`
  mutation removeHrKarkunTrainingCourse($_id: String!) {
    removeHrKarkunTrainingCourse(_id: $_id)
  }
`;

// ---------------------------------------------------------------------------
// Sessions
// ---------------------------------------------------------------------------

const SESSION_SUMMARY_FIELDS = gql`
  fragment HrKarkunTrainingSessionSummaryFields on HrKarkunTrainingSessionType {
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

export const PAGED_HR_KARKUN_TRAINING_SESSIONS: TypedDocumentNode<
  PagedHrKarkunTrainingSessionsQuery,
  PagedHrKarkunTrainingSessionsQueryVariables
> = gql`
  query pagedHrKarkunTrainingSessions(
    $statuses: [String]
    $courseId: String
    $fromDate: String
    $toDate: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedHrKarkunTrainingSessions(
      statuses: $statuses
      courseId: $courseId
      fromDate: $fromDate
      toDate: $toDate
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        ...HrKarkunTrainingSessionSummaryFields
      }
    }
  }
  ${SESSION_SUMMARY_FIELDS}
`;

const SESSION_FIELDS = gql`
  fragment HrKarkunTrainingSessionFields on HrKarkunTrainingSessionType {
    ...HrKarkunTrainingSessionSummaryFields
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
      person {
        _id
        sharedData {
          name
          imageUrl
          imageThumbnailUrl
        }
        karkunData {
          teams {
            _id
            duty {
              _id
              name
            }
          }
        }
      }
    }
  }
  ${SESSION_SUMMARY_FIELDS}
`;

export const HR_KARKUN_TRAINING_SESSION_BY_ID: TypedDocumentNode<
  HrKarkunTrainingSessionByIdQuery,
  HrKarkunTrainingSessionByIdQueryVariables
> = gql`
  query hrKarkunTrainingSessionById($_id: String!) {
    hrKarkunTrainingSessionById(_id: $_id) {
      ...HrKarkunTrainingSessionFields
    }
  }
  ${SESSION_FIELDS}
`;

export const HR_KARKUN_TRAINING_SESSIONS_BY_PERSON_ID: TypedDocumentNode<
  HrKarkunTrainingSessionsByPersonIdQuery,
  HrKarkunTrainingSessionsByPersonIdQueryVariables
> = gql`
  query hrKarkunTrainingSessionsByPersonId($personId: String!) {
    hrKarkunTrainingSessionsByPersonId(personId: $personId) {
      ...HrKarkunTrainingSessionSummaryFields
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

export const CREATE_HR_KARKUN_TRAINING_SESSION: TypedDocumentNode<
  CreateHrKarkunTrainingSessionMutation,
  CreateHrKarkunTrainingSessionMutationVariables
> = gql`
  mutation createHrKarkunTrainingSession(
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
    createHrKarkunTrainingSession(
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
      ...HrKarkunTrainingSessionSummaryFields
    }
  }
  ${SESSION_SUMMARY_FIELDS}
`;

export const UPDATE_HR_KARKUN_TRAINING_SESSION: TypedDocumentNode<
  UpdateHrKarkunTrainingSessionMutation,
  UpdateHrKarkunTrainingSessionMutationVariables
> = gql`
  mutation updateHrKarkunTrainingSession(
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
    updateHrKarkunTrainingSession(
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
      ...HrKarkunTrainingSessionFields
    }
  }
  ${SESSION_FIELDS}
`;

export const ADD_HR_KARKUN_TRAINING_ATTENDEES: TypedDocumentNode<
  AddHrKarkunTrainingAttendeesMutation,
  AddHrKarkunTrainingAttendeesMutationVariables
> = gql`
  mutation addHrKarkunTrainingAttendees($_id: String!, $personIds: [String]!) {
    addHrKarkunTrainingAttendees(_id: $_id, personIds: $personIds) {
      ...HrKarkunTrainingSessionFields
    }
  }
  ${SESSION_FIELDS}
`;

export const REMOVE_HR_KARKUN_TRAINING_ATTENDEE: TypedDocumentNode<
  RemoveHrKarkunTrainingAttendeeMutation,
  RemoveHrKarkunTrainingAttendeeMutationVariables
> = gql`
  mutation removeHrKarkunTrainingAttendee($_id: String!, $personId: String!) {
    removeHrKarkunTrainingAttendee(_id: $_id, personId: $personId) {
      ...HrKarkunTrainingSessionFields
    }
  }
  ${SESSION_FIELDS}
`;

export const COMPLETE_HR_KARKUN_TRAINING_SESSION: TypedDocumentNode<
  CompleteHrKarkunTrainingSessionMutation,
  CompleteHrKarkunTrainingSessionMutationVariables
> = gql`
  mutation completeHrKarkunTrainingSession(
    $_id: String!
    $version: Int!
    $results: [HrKarkunTrainingAttendeeResultInput]!
  ) {
    completeHrKarkunTrainingSession(_id: $_id, version: $version, results: $results) {
      ...HrKarkunTrainingSessionFields
    }
  }
  ${SESSION_FIELDS}
`;

export const CANCEL_HR_KARKUN_TRAINING_SESSION: TypedDocumentNode<
  CancelHrKarkunTrainingSessionMutation,
  CancelHrKarkunTrainingSessionMutationVariables
> = gql`
  mutation cancelHrKarkunTrainingSession($_id: String!, $cancellationReason: String) {
    cancelHrKarkunTrainingSession(_id: $_id, cancellationReason: $cancellationReason) {
      ...HrKarkunTrainingSessionFields
    }
  }
  ${SESSION_FIELDS}
`;

// ---------------------------------------------------------------------------
// Training needs
// ---------------------------------------------------------------------------

export const HR_KARKUN_TRAINING_NEEDS: TypedDocumentNode<
  HrKarkunTrainingNeedsQuery,
  HrKarkunTrainingNeedsQueryVariables
> = gql`
  query hrKarkunTrainingNeeds($dutyId: String) {
    hrKarkunTrainingNeeds(dutyId: $dutyId) {
      courseId
      course {
        _id
        title
      }
      people {
        personId
        competencyIds
        person {
          _id
          sharedData {
            name
          }
          karkunData {
            teams {
              _id
              duty {
                _id
                name
              }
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

const PAGED_HR_KARKUN_TRAINING_KARKUNS = gql`
  query pagedHrKarkunTrainingKarkuns(
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedHrKarkunTrainingKarkuns(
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

/** Karkuns of Multan, to add to a session. */
export const hrKarkunTrainingKarkunSource: PersonSearchSource<PagedHrKarkunTrainingKarkunsQuery> = {
  query: PAGED_HR_KARKUN_TRAINING_KARKUNS,
  select: data => data.pagedHrKarkunTrainingKarkuns,
  description: 'Showing karkuns of Multan.',
};

const PAGED_HR_KARKUN_TRAINING_TRAINERS = gql`
  query pagedHrKarkunTrainingTrainers(
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedHrKarkunTrainingTrainers(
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
export const hrKarkunTrainingTrainerSource: PersonSearchSource<PagedHrKarkunTrainingTrainersQuery> = {
  query: PAGED_HR_KARKUN_TRAINING_TRAINERS,
  select: data => data.pagedHrKarkunTrainingTrainers,
  description: 'Showing karkuns of Multan.',
};

/** Queries to refetch after a session changes. */
export const KARKUN_TRAINING_REFETCH_QUERIES = [
  'pagedHrKarkunTrainingSessions',
  'hrKarkunTrainingSessionById',
  'hrKarkunTrainingSessionsByPersonId',
  'hrKarkunTrainingNeeds',
  'hrKarkunCompetencesByPersonId',
  'hrKarkunCompetenceGaps',
  'hrKarkunSkillsMatrix',
  'pagedHrKarkunExpiringCompetences',
  'hrKarkunDutyCompetenceWarnings',
];
