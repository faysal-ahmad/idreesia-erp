import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  DutyPlanDaysQuery,
  DutyPlanDaysQueryVariables,
  DutyPlanWeekQuery,
  DutyPlanWeekQueryVariables,
  HrKarkunDutyCompetenceWarningsQuery,
  HrKarkunDutyCompetenceWarningsQueryVariables,
  SetDutyDayOverrideMutation,
  SetDutyDayOverrideMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const DUTY_PLAN_WEEK: TypedDocumentNode<
  DutyPlanWeekQuery,
  DutyPlanWeekQueryVariables
> = gql`
  query dutyPlanWeek($dutyId: String!, $locationId: String!) {
    dutyPlanWeek(dutyId: $dutyId, locationId: $locationId) {
      shifts {
        _id
        name
        startTime
        endTime
      }
      slots {
        shiftId
        teamId
        teamName
        startDate
      }
    }
  }
`;

export const DUTY_PLAN_DAYS: TypedDocumentNode<
  DutyPlanDaysQuery,
  DutyPlanDaysQueryVariables
> = gql`
  query dutyPlanDays(
    $dutyId: String!
    $locationId: String!
    $startDate: String!
  ) {
    dutyPlanDays(
      dutyId: $dutyId
      locationId: $locationId
      startDate: $startDate
    ) {
      startDate
      days {
        date
        dayOfWeek
        locked
        slots {
          shiftId
          shiftName
          teamName
          teamKarkuns {
            karkunId
            name
            off
            imageUrl
            imageThumbnailUrl
            attendance
          }
          addedKarkuns {
            karkunId
            name
            imageUrl
            imageThumbnailUrl
            attendance
          }
          addedKarkunIds
          absentKarkunIds
        }
      }
    }
  }
`;

export const SET_DUTY_DAY_OVERRIDE: TypedDocumentNode<
  SetDutyDayOverrideMutation,
  SetDutyDayOverrideMutationVariables
> = gql`
  mutation setDutyDayOverride(
    $dutyId: String!
    $locationId: String!
    $shiftId: String!
    $date: String!
    $addedKarkunIds: [String!]
    $absentKarkunIds: [String!]
  ) {
    setDutyDayOverride(
      dutyId: $dutyId
      locationId: $locationId
      shiftId: $shiftId
      date: $date
      addedKarkunIds: $addedKarkunIds
      absentKarkunIds: $absentKarkunIds
    )
  }
`;

// The duty's mandatory competences the karkuns shown don't meet. Only warns.
export const HR_KARKUN_DUTY_COMPETENCE_WARNINGS: TypedDocumentNode<
  HrKarkunDutyCompetenceWarningsQuery,
  HrKarkunDutyCompetenceWarningsQueryVariables
> = gql`
  query hrKarkunDutyCompetenceWarnings($dutyId: String!, $karkunIds: [String]!) {
    hrKarkunDutyCompetenceWarnings(dutyId: $dutyId, karkunIds: $karkunIds) {
      karkunId
      issues {
        competencyId
        requiredLevel
        level
        expiresOn
        status
        competency {
          _id
          name
        }
      }
    }
  }
`;
