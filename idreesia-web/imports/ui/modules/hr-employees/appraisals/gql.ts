import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AllAppraisalTemplatesQuery,
  AllAppraisalTemplatesQueryVariables,
  AppraisalByIdQuery,
  AppraisalByIdQueryVariables,
  AppraisalsByPersonIdQuery,
  AppraisalsByPersonIdQueryVariables,
  CancelAppraisalMutation,
  CancelAppraisalMutationVariables,
  CloseAppraisalMutation,
  CloseAppraisalMutationVariables,
  CreateAppraisalMutation,
  CreateAppraisalMutationVariables,
  CreateAppraisalTemplateMutation,
  CreateAppraisalTemplateMutationVariables,
  PagedAppraisalEmployeesQuery,
  PagedAppraisalReviewersQuery,
  PagedAppraisalsQuery,
  PagedAppraisalsQueryVariables,
  ProbationAppraisalQuery,
  ProbationAppraisalQueryVariables,
  RecordAppraisalAcknowledgementMutation,
  RecordAppraisalAcknowledgementMutationVariables,
  RemoveAppraisalTemplateMutation,
  RemoveAppraisalTemplateMutationVariables,
  ReturnAppraisalMutation,
  ReturnAppraisalMutationVariables,
  ReviewAppraisalMutation,
  ReviewAppraisalMutationVariables,
  SubmitAppraisalMutation,
  SubmitAppraisalMutationVariables,
  UpdateAppraisalMutation,
  UpdateAppraisalMutationVariables,
  UpdateAppraisalTemplateMutation,
  UpdateAppraisalTemplateMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

import {
  PICKER_PERSON_FIELDS,
  type PersonSearchSource,
} from '/imports/ui/modules/helpers/controls/person-picker';

const TEMPLATE_FIELDS = gql`
  fragment AppraisalTemplateFields on AppraisalTemplateType {
    _id
    name
    type
    ratingLabels
    isActive
    usedCount
    criteria {
      _id
      title
      description
      weight
    }
    createdAt
    createdBy
    updatedAt
    updatedBy
  }
`;

const APPRAISAL_SUMMARY_FIELDS = gql`
  fragment HrAppraisalSummaryFields on HrAppraisalType {
    _id
    personId
    templateId
    templateName
    type
    periodFrom
    periodTo
    reviewerPersonId
    overallRating
    status
    version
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
    reviewer {
      _id
      sharedData {
        name
      }
    }
  }
`;

const APPRAISAL_FIELDS = gql`
  fragment HrAppraisalFields on HrAppraisalType {
    ...HrAppraisalSummaryFields
    ratingLabels
    ratings {
      criterionId
      title
      description
      weight
      rating
      comments
    }
    strengths
    improvements
    recommendedCourseIds
    recommendedCourses {
      _id
      title
    }
    submittedAt
    submittedBy
    returnedAt
    returnedBy
    returnReason
    reviewedAt
    reviewedBy
    reviewerComments
    acknowledgedAt
    ackMethod
    ackRecordedBy
    employeeComments
    closedAt
    closedBy
    cancelledAt
    cancelledBy
    cancellationReason
    fileCount
    createdAt
    createdBy
    updatedAt
    updatedBy
  }
  ${APPRAISAL_SUMMARY_FIELDS}
`;

export const ALL_APPRAISAL_TEMPLATES: TypedDocumentNode<
  AllAppraisalTemplatesQuery,
  AllAppraisalTemplatesQueryVariables
> = gql`
  query allAppraisalTemplates {
    allAppraisalTemplates {
      ...AppraisalTemplateFields
    }
  }
  ${TEMPLATE_FIELDS}
`;

export const CREATE_APPRAISAL_TEMPLATE: TypedDocumentNode<
  CreateAppraisalTemplateMutation,
  CreateAppraisalTemplateMutationVariables
> = gql`
  mutation createAppraisalTemplate(
    $name: String!
    $type: String!
    $ratingLabels: [String]
    $criteria: [AppraisalCriterionInput]!
    $isActive: Boolean!
  ) {
    createAppraisalTemplate(
      name: $name
      type: $type
      ratingLabels: $ratingLabels
      criteria: $criteria
      isActive: $isActive
    ) {
      ...AppraisalTemplateFields
    }
  }
  ${TEMPLATE_FIELDS}
`;

export const UPDATE_APPRAISAL_TEMPLATE: TypedDocumentNode<
  UpdateAppraisalTemplateMutation,
  UpdateAppraisalTemplateMutationVariables
> = gql`
  mutation updateAppraisalTemplate(
    $_id: String!
    $name: String!
    $type: String!
    $ratingLabels: [String]
    $criteria: [AppraisalCriterionInput]!
    $isActive: Boolean!
  ) {
    updateAppraisalTemplate(
      _id: $_id
      name: $name
      type: $type
      ratingLabels: $ratingLabels
      criteria: $criteria
      isActive: $isActive
    ) {
      ...AppraisalTemplateFields
    }
  }
  ${TEMPLATE_FIELDS}
`;

export const REMOVE_APPRAISAL_TEMPLATE: TypedDocumentNode<
  RemoveAppraisalTemplateMutation,
  RemoveAppraisalTemplateMutationVariables
> = gql`
  mutation removeAppraisalTemplate($_id: String!) {
    removeAppraisalTemplate(_id: $_id)
  }
`;

export const PAGED_APPRAISALS: TypedDocumentNode<
  PagedAppraisalsQuery,
  PagedAppraisalsQueryVariables
> = gql`
  query pagedAppraisals(
    $statuses: [String]
    $type: String
    $personId: String
    $jobId: String
    $fromDate: String
    $toDate: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedAppraisals(
      statuses: $statuses
      type: $type
      personId: $personId
      jobId: $jobId
      fromDate: $fromDate
      toDate: $toDate
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        ...HrAppraisalSummaryFields
      }
    }
  }
  ${APPRAISAL_SUMMARY_FIELDS}
`;

export const APPRAISAL_BY_ID: TypedDocumentNode<
  AppraisalByIdQuery,
  AppraisalByIdQueryVariables
> = gql`
  query appraisalById($_id: String!) {
    appraisalById(_id: $_id) {
      ...HrAppraisalFields
    }
  }
  ${APPRAISAL_FIELDS}
`;

export const APPRAISALS_BY_PERSON_ID: TypedDocumentNode<
  AppraisalsByPersonIdQuery,
  AppraisalsByPersonIdQueryVariables
> = gql`
  query appraisalsByPersonId($personId: String!) {
    appraisalsByPersonId(personId: $personId) {
      ...HrAppraisalSummaryFields
    }
  }
  ${APPRAISAL_SUMMARY_FIELDS}
`;

export const PROBATION_APPRAISAL: TypedDocumentNode<
  ProbationAppraisalQuery,
  ProbationAppraisalQueryVariables
> = gql`
  query probationAppraisal($personId: String!) {
    probationAppraisal(personId: $personId) {
      _id
      templateName
      periodFrom
      periodTo
      overallRating
      status
      ratingLabels
    }
  }
`;

export const CREATE_APPRAISAL: TypedDocumentNode<
  CreateAppraisalMutation,
  CreateAppraisalMutationVariables
> = gql`
  mutation createAppraisal(
    $personId: String!
    $templateId: String!
    $periodFrom: String!
    $periodTo: String!
    $reviewerPersonId: String
  ) {
    createAppraisal(
      personId: $personId
      templateId: $templateId
      periodFrom: $periodFrom
      periodTo: $periodTo
      reviewerPersonId: $reviewerPersonId
    ) {
      ...HrAppraisalFields
    }
  }
  ${APPRAISAL_FIELDS}
`;

export const UPDATE_APPRAISAL: TypedDocumentNode<
  UpdateAppraisalMutation,
  UpdateAppraisalMutationVariables
> = gql`
  mutation updateAppraisal(
    $_id: String!
    $version: Int!
    $periodFrom: String!
    $periodTo: String!
    $reviewerPersonId: String
    $ratings: [AppraisalRatingInput]
    $strengths: String
    $improvements: String
    $recommendedCourseIds: [String]
  ) {
    updateAppraisal(
      _id: $_id
      version: $version
      periodFrom: $periodFrom
      periodTo: $periodTo
      reviewerPersonId: $reviewerPersonId
      ratings: $ratings
      strengths: $strengths
      improvements: $improvements
      recommendedCourseIds: $recommendedCourseIds
    ) {
      ...HrAppraisalFields
    }
  }
  ${APPRAISAL_FIELDS}
`;

export const SUBMIT_APPRAISAL: TypedDocumentNode<
  SubmitAppraisalMutation,
  SubmitAppraisalMutationVariables
> = gql`
  mutation submitAppraisal($_id: String!) {
    submitAppraisal(_id: $_id) {
      ...HrAppraisalFields
    }
  }
  ${APPRAISAL_FIELDS}
`;

export const RETURN_APPRAISAL: TypedDocumentNode<
  ReturnAppraisalMutation,
  ReturnAppraisalMutationVariables
> = gql`
  mutation returnAppraisal($_id: String!, $returnReason: String!) {
    returnAppraisal(_id: $_id, returnReason: $returnReason) {
      ...HrAppraisalFields
    }
  }
  ${APPRAISAL_FIELDS}
`;

export const REVIEW_APPRAISAL: TypedDocumentNode<
  ReviewAppraisalMutation,
  ReviewAppraisalMutationVariables
> = gql`
  mutation reviewAppraisal($_id: String!, $reviewerComments: String) {
    reviewAppraisal(_id: $_id, reviewerComments: $reviewerComments) {
      ...HrAppraisalFields
    }
  }
  ${APPRAISAL_FIELDS}
`;

export const RECORD_APPRAISAL_ACKNOWLEDGEMENT: TypedDocumentNode<
  RecordAppraisalAcknowledgementMutation,
  RecordAppraisalAcknowledgementMutationVariables
> = gql`
  mutation recordAppraisalAcknowledgement(
    $_id: String!
    $acknowledgedOn: String
    $employeeComments: String
  ) {
    recordAppraisalAcknowledgement(
      _id: $_id
      acknowledgedOn: $acknowledgedOn
      employeeComments: $employeeComments
    ) {
      ...HrAppraisalFields
    }
  }
  ${APPRAISAL_FIELDS}
`;

export const CLOSE_APPRAISAL: TypedDocumentNode<
  CloseAppraisalMutation,
  CloseAppraisalMutationVariables
> = gql`
  mutation closeAppraisal($_id: String!) {
    closeAppraisal(_id: $_id) {
      ...HrAppraisalFields
    }
  }
  ${APPRAISAL_FIELDS}
`;

export const CANCEL_APPRAISAL: TypedDocumentNode<
  CancelAppraisalMutation,
  CancelAppraisalMutationVariables
> = gql`
  mutation cancelAppraisal($_id: String!, $cancellationReason: String) {
    cancelAppraisal(_id: $_id, cancellationReason: $cancellationReason) {
      ...HrAppraisalFields
    }
  }
  ${APPRAISAL_FIELDS}
`;

const PAGED_APPRAISAL_EMPLOYEES = gql`
  query pagedAppraisalEmployees(
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedAppraisalEmployees(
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

/** Current employees, to appraise. */
export const appraisalEmployeeSource: PersonSearchSource<PagedAppraisalEmployeesQuery> = {
  query: PAGED_APPRAISAL_EMPLOYEES,
  select: data => data.pagedAppraisalEmployees,
  description: 'Showing current employees.',
};

const PAGED_APPRAISAL_REVIEWERS = gql`
  query pagedAppraisalReviewers(
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedAppraisalReviewers(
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

/** Karkuns of Multan, to pick a reviewer. */
export const appraisalReviewerSource: PersonSearchSource<PagedAppraisalReviewersQuery> = {
  query: PAGED_APPRAISAL_REVIEWERS,
  select: data => data.pagedAppraisalReviewers,
  description: 'Showing karkuns of Multan.',
};

/** Queries to refetch after an appraisal changes. */
export const APPRAISAL_REFETCH_QUERIES = [
  'pagedAppraisals',
  'appraisalById',
  'appraisalsByPersonId',
  'probationAppraisal',
  'allAppraisalTemplates',
  'trainingNeeds',
];
