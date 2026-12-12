import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AllHrKarkunDocumentDutiesQuery,
  AllHrKarkunDocumentDutiesQueryVariables,
  AllHrKarkunDocumentTeamsQuery,
  AllHrKarkunDocumentTeamsQueryVariables,
  AllHrKarkunDocumentsQuery,
  AllHrKarkunDocumentsQueryVariables,
  ApproveHrKarkunDocumentRevisionMutation,
  ApproveHrKarkunDocumentRevisionMutationVariables,
  CreateHrKarkunDocumentMutation,
  CreateHrKarkunDocumentMutationVariables,
  CreateHrKarkunDocumentRevisionMutation,
  CreateHrKarkunDocumentRevisionMutationVariables,
  HrKarkunDocumentAcknowledgementStatusQuery,
  HrKarkunDocumentAcknowledgementStatusQueryVariables,
  HrKarkunDocumentByIdQuery,
  HrKarkunDocumentByIdQueryVariables,
  HrKarkunDocumentRevisionContentQuery,
  HrKarkunDocumentRevisionContentQueryVariables,
  HrKarkunDocumentsByPersonIdQuery,
  HrKarkunDocumentsByPersonIdQueryVariables,
  MarkHrKarkunDocumentObsoleteMutation,
  MarkHrKarkunDocumentObsoleteMutationVariables,
  PagedHrKarkunDocumentKarkunsQuery,
  PagedHrKarkunDocumentOwnersQuery,
  PagedHrKarkunDocumentsQuery,
  PagedHrKarkunDocumentsQueryVariables,
  ReactivateHrKarkunDocumentMutation,
  ReactivateHrKarkunDocumentMutationVariables,
  RecordHrKarkunDocumentAcknowledgementsMutation,
  RecordHrKarkunDocumentAcknowledgementsMutationVariables,
  RecordHrKarkunDocumentReviewMutation,
  RecordHrKarkunDocumentReviewMutationVariables,
  RemoveHrKarkunDocumentAcknowledgementMutation,
  RemoveHrKarkunDocumentAcknowledgementMutationVariables,
  ReturnHrKarkunDocumentRevisionMutation,
  ReturnHrKarkunDocumentRevisionMutationVariables,
  ReviewHrKarkunDocumentContentMutation,
  ReviewHrKarkunDocumentContentMutationVariables,
  SaveHrKarkunDocumentRevisionContentMutation,
  SaveHrKarkunDocumentRevisionContentMutationVariables,
  SetHrKarkunDocumentAssignmentsMutation,
  SetHrKarkunDocumentAssignmentsMutationVariables,
  SubmitHrKarkunDocumentRevisionMutation,
  SubmitHrKarkunDocumentRevisionMutationVariables,
  UpdateHrKarkunDocumentMutation,
  UpdateHrKarkunDocumentMutationVariables,
  UpdateHrKarkunDocumentRevisionMutation,
  UpdateHrKarkunDocumentRevisionMutationVariables,
  WithdrawHrKarkunDocumentRevisionMutation,
  WithdrawHrKarkunDocumentRevisionMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

import {
  PICKER_PERSON_FIELDS,
  type PersonSearchSource,
} from '/imports/ui/modules/helpers/controls/person-picker';

const REVISION_FIELDS = gql`
  fragment HrKarkunDocumentRevisionFields on HrKarkunDocumentRevisionType {
    _id
    documentId
    revisionNo
    changeSummary
    status
    submittedAt
    submittedBy
    returnedAt
    returnedBy
    returnReason
    approvedAt
    approvedBy
    effectiveDate
    supersededAt
    withdrawnAt
    withdrawnBy
    version
    hasContent
    createdAt
    createdBy
    updatedAt
    updatedBy
  }
`;

const DOCUMENT_SUMMARY_FIELDS = gql`
  fragment HrKarkunDocumentSummaryFields on HrKarkunDocumentType {
    _id
    documentNo
    title
    category
    description
    ownerPersonId
    reviewIntervalMonths
    currentRevisionId
    effectiveDate
    reviewDueDate
    lastReviewedAt
    status
    version
    isReviewDue
    audienceCount
    acknowledgedCount
    owner {
      _id
      sharedData {
        name
      }
    }
    currentRevision {
      _id
      revisionNo
      hasContent
    }
  }
`;

export const PAGED_HR_KARKUN_DOCUMENTS: TypedDocumentNode<
  PagedHrKarkunDocumentsQuery,
  PagedHrKarkunDocumentsQueryVariables
> = gql`
  query pagedHrKarkunDocuments(
    $text: String
    $category: String
    $status: String
    $reviewDue: Boolean
    $pageIndex: String
    $pageSize: String
  ) {
    pagedHrKarkunDocuments(
      text: $text
      category: $category
      status: $status
      reviewDue: $reviewDue
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        ...HrKarkunDocumentSummaryFields
      }
    }
  }
  ${DOCUMENT_SUMMARY_FIELDS}
`;

export const ALL_HR_KARKUN_DOCUMENTS: TypedDocumentNode<
  AllHrKarkunDocumentsQuery,
  AllHrKarkunDocumentsQueryVariables
> = gql`
  query allHrKarkunDocuments {
    allHrKarkunDocuments {
      _id
      documentNo
      title
    }
  }
`;

export const HR_KARKUN_DOCUMENT_BY_ID: TypedDocumentNode<
  HrKarkunDocumentByIdQuery,
  HrKarkunDocumentByIdQueryVariables
> = gql`
  query hrKarkunDocumentById($_id: String!) {
    hrKarkunDocumentById(_id: $_id) {
      ...HrKarkunDocumentSummaryFields
      lastReviewedBy
      createdAt
      createdBy
      updatedAt
      updatedBy
      revisions {
        ...HrKarkunDocumentRevisionFields
      }
      assignments {
        _id
        targetType
        targetId
        targetName
      }
    }
  }
  ${DOCUMENT_SUMMARY_FIELDS}
  ${REVISION_FIELDS}
`;

export const HR_KARKUN_DOCUMENT_ACKNOWLEDGEMENT_STATUS: TypedDocumentNode<
  HrKarkunDocumentAcknowledgementStatusQuery,
  HrKarkunDocumentAcknowledgementStatusQueryVariables
> = gql`
  query hrKarkunDocumentAcknowledgementStatus($documentId: String!) {
    hrKarkunDocumentAcknowledgementStatus(documentId: $documentId) {
      personId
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
      acknowledgement {
        _id
        acknowledgedAt
        method
      }
    }
  }
`;

export const HR_KARKUN_DOCUMENTS_BY_PERSON_ID: TypedDocumentNode<
  HrKarkunDocumentsByPersonIdQuery,
  HrKarkunDocumentsByPersonIdQueryVariables
> = gql`
  query hrKarkunDocumentsByPersonId($personId: String!) {
    hrKarkunDocumentsByPersonId(personId: $personId) {
      documentId
      document {
        _id
        documentNo
        title
        category
        effectiveDate
        currentRevision {
          _id
          revisionNo
        }
      }
      acknowledgement {
        _id
        acknowledgedAt
      }
    }
  }
`;

/** Duties (not mehfil duties), to assign a document to. */
export const ALL_HR_KARKUN_DOCUMENT_DUTIES: TypedDocumentNode<
  AllHrKarkunDocumentDutiesQuery,
  AllHrKarkunDocumentDutiesQueryVariables
> = gql`
  query allHrKarkunDocumentDuties {
    allHrKarkunDocumentDuties {
      _id
      name
    }
  }
`;

/** Teams, to assign a document to. */
export const ALL_HR_KARKUN_DOCUMENT_TEAMS: TypedDocumentNode<
  AllHrKarkunDocumentTeamsQuery,
  AllHrKarkunDocumentTeamsQueryVariables
> = gql`
  query allHrKarkunDocumentTeams {
    allHrKarkunDocumentTeams {
      _id
      name
      duty {
        _id
        name
      }
    }
  }
`;

export const CREATE_HR_KARKUN_DOCUMENT: TypedDocumentNode<
  CreateHrKarkunDocumentMutation,
  CreateHrKarkunDocumentMutationVariables
> = gql`
  mutation createHrKarkunDocument(
    $documentNo: String!
    $title: String!
    $category: String!
    $description: String
    $ownerPersonId: String
    $reviewIntervalMonths: Int!
  ) {
    createHrKarkunDocument(
      documentNo: $documentNo
      title: $title
      category: $category
      description: $description
      ownerPersonId: $ownerPersonId
      reviewIntervalMonths: $reviewIntervalMonths
    ) {
      _id
    }
  }
`;

export const UPDATE_HR_KARKUN_DOCUMENT: TypedDocumentNode<
  UpdateHrKarkunDocumentMutation,
  UpdateHrKarkunDocumentMutationVariables
> = gql`
  mutation updateHrKarkunDocument(
    $_id: String!
    $version: Int!
    $documentNo: String!
    $title: String!
    $category: String!
    $description: String
    $ownerPersonId: String
    $reviewIntervalMonths: Int!
  ) {
    updateHrKarkunDocument(
      _id: $_id
      version: $version
      documentNo: $documentNo
      title: $title
      category: $category
      description: $description
      ownerPersonId: $ownerPersonId
      reviewIntervalMonths: $reviewIntervalMonths
    ) {
      _id
    }
  }
`;

export const MARK_HR_KARKUN_DOCUMENT_OBSOLETE: TypedDocumentNode<
  MarkHrKarkunDocumentObsoleteMutation,
  MarkHrKarkunDocumentObsoleteMutationVariables
> = gql`
  mutation markHrKarkunDocumentObsolete($_id: String!) {
    markHrKarkunDocumentObsolete(_id: $_id) {
      _id
    }
  }
`;

export const REACTIVATE_HR_KARKUN_DOCUMENT: TypedDocumentNode<
  ReactivateHrKarkunDocumentMutation,
  ReactivateHrKarkunDocumentMutationVariables
> = gql`
  mutation reactivateHrKarkunDocument($_id: String!) {
    reactivateHrKarkunDocument(_id: $_id) {
      _id
    }
  }
`;

export const RECORD_HR_KARKUN_DOCUMENT_REVIEW: TypedDocumentNode<
  RecordHrKarkunDocumentReviewMutation,
  RecordHrKarkunDocumentReviewMutationVariables
> = gql`
  mutation recordHrKarkunDocumentReview($_id: String!, $reviewedOn: String, $remarks: String) {
    recordHrKarkunDocumentReview(_id: $_id, reviewedOn: $reviewedOn, remarks: $remarks) {
      _id
    }
  }
`;

export const CREATE_HR_KARKUN_DOCUMENT_REVISION: TypedDocumentNode<
  CreateHrKarkunDocumentRevisionMutation,
  CreateHrKarkunDocumentRevisionMutationVariables
> = gql`
  mutation createHrKarkunDocumentRevision($documentId: String!, $changeSummary: String) {
    createHrKarkunDocumentRevision(documentId: $documentId, changeSummary: $changeSummary) {
      ...HrKarkunDocumentRevisionFields
    }
  }
  ${REVISION_FIELDS}
`;

export const UPDATE_HR_KARKUN_DOCUMENT_REVISION: TypedDocumentNode<
  UpdateHrKarkunDocumentRevisionMutation,
  UpdateHrKarkunDocumentRevisionMutationVariables
> = gql`
  mutation updateHrKarkunDocumentRevision($_id: String!, $changeSummary: String) {
    updateHrKarkunDocumentRevision(_id: $_id, changeSummary: $changeSummary) {
      ...HrKarkunDocumentRevisionFields
    }
  }
  ${REVISION_FIELDS}
`;

export const SUBMIT_HR_KARKUN_DOCUMENT_REVISION: TypedDocumentNode<
  SubmitHrKarkunDocumentRevisionMutation,
  SubmitHrKarkunDocumentRevisionMutationVariables
> = gql`
  mutation submitHrKarkunDocumentRevision($_id: String!, $changeSummary: String) {
    submitHrKarkunDocumentRevision(_id: $_id, changeSummary: $changeSummary) {
      ...HrKarkunDocumentRevisionFields
    }
  }
  ${REVISION_FIELDS}
`;

export const WITHDRAW_HR_KARKUN_DOCUMENT_REVISION: TypedDocumentNode<
  WithdrawHrKarkunDocumentRevisionMutation,
  WithdrawHrKarkunDocumentRevisionMutationVariables
> = gql`
  mutation withdrawHrKarkunDocumentRevision($_id: String!) {
    withdrawHrKarkunDocumentRevision(_id: $_id) {
      ...HrKarkunDocumentRevisionFields
    }
  }
  ${REVISION_FIELDS}
`;

export const RETURN_HR_KARKUN_DOCUMENT_REVISION: TypedDocumentNode<
  ReturnHrKarkunDocumentRevisionMutation,
  ReturnHrKarkunDocumentRevisionMutationVariables
> = gql`
  mutation returnHrKarkunDocumentRevision($_id: String!, $returnReason: String!) {
    returnHrKarkunDocumentRevision(_id: $_id, returnReason: $returnReason) {
      ...HrKarkunDocumentRevisionFields
    }
  }
  ${REVISION_FIELDS}
`;

export const APPROVE_HR_KARKUN_DOCUMENT_REVISION: TypedDocumentNode<
  ApproveHrKarkunDocumentRevisionMutation,
  ApproveHrKarkunDocumentRevisionMutationVariables
> = gql`
  mutation approveHrKarkunDocumentRevision($_id: String!, $effectiveDate: String) {
    approveHrKarkunDocumentRevision(_id: $_id, effectiveDate: $effectiveDate) {
      ...HrKarkunDocumentRevisionFields
    }
  }
  ${REVISION_FIELDS}
`;

export const SET_HR_KARKUN_DOCUMENT_ASSIGNMENTS: TypedDocumentNode<
  SetHrKarkunDocumentAssignmentsMutation,
  SetHrKarkunDocumentAssignmentsMutationVariables
> = gql`
  mutation setHrKarkunDocumentAssignments(
    $documentId: String!
    $dutyIds: [String]!
    $teamIds: [String]!
    $personIds: [String]!
  ) {
    setHrKarkunDocumentAssignments(
      documentId: $documentId
      dutyIds: $dutyIds
      teamIds: $teamIds
      personIds: $personIds
    ) {
      _id
    }
  }
`;

export const RECORD_HR_KARKUN_DOCUMENT_ACKNOWLEDGEMENTS: TypedDocumentNode<
  RecordHrKarkunDocumentAcknowledgementsMutation,
  RecordHrKarkunDocumentAcknowledgementsMutationVariables
> = gql`
  mutation recordHrKarkunDocumentAcknowledgements(
    $documentId: String!
    $personIds: [String]!
    $acknowledgedOn: String
  ) {
    recordHrKarkunDocumentAcknowledgements(
      documentId: $documentId
      personIds: $personIds
      acknowledgedOn: $acknowledgedOn
    )
  }
`;

export const REMOVE_HR_KARKUN_DOCUMENT_ACKNOWLEDGEMENT: TypedDocumentNode<
  RemoveHrKarkunDocumentAcknowledgementMutation,
  RemoveHrKarkunDocumentAcknowledgementMutationVariables
> = gql`
  mutation removeHrKarkunDocumentAcknowledgement($_id: String!) {
    removeHrKarkunDocumentAcknowledgement(_id: $_id)
  }
`;

const PAGED_HR_KARKUN_DOCUMENT_KARKUNS = gql`
  query pagedHrKarkunDocumentKarkuns(
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedHrKarkunDocumentKarkuns(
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

/** Karkuns of Multan, to assign a document to. */
export const hrKarkunDocumentKarkunSource: PersonSearchSource<PagedHrKarkunDocumentKarkunsQuery> = {
  query: PAGED_HR_KARKUN_DOCUMENT_KARKUNS,
  select: data => data.pagedHrKarkunDocumentKarkuns,
  description: 'Showing karkuns of Multan.',
};

const PAGED_HR_KARKUN_DOCUMENT_OWNERS = gql`
  query pagedHrKarkunDocumentOwners(
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedHrKarkunDocumentOwners(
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

/** Karkuns of Multan, to pick a document's owner. */
export const hrKarkunDocumentOwnerSource: PersonSearchSource<PagedHrKarkunDocumentOwnersQuery> = {
  query: PAGED_HR_KARKUN_DOCUMENT_OWNERS,
  select: data => data.pagedHrKarkunDocumentOwners,
  description: 'Showing karkuns of Multan.',
};

// ---------------------------------------------------------------------------
// A revision's Markdown text, in English and Urdu
// ---------------------------------------------------------------------------

export const HR_KARKUN_DOCUMENT_REVISION_CONTENT: TypedDocumentNode<
  HrKarkunDocumentRevisionContentQuery,
  HrKarkunDocumentRevisionContentQueryVariables
> = gql`
  query hrKarkunDocumentRevisionContent($_id: String!) {
    hrKarkunDocumentRevisionById(_id: $_id) {
      ...HrKarkunDocumentRevisionFields
      englishContent
      urduContent
      englishUpdatedAt
      urduUpdatedAt
      document {
        _id
        documentNo
        title
        category
        status
        currentRevisionId
      }
    }
  }
  ${REVISION_FIELDS}
`;

export const SAVE_HR_KARKUN_DOCUMENT_REVISION_CONTENT: TypedDocumentNode<
  SaveHrKarkunDocumentRevisionContentMutation,
  SaveHrKarkunDocumentRevisionContentMutationVariables
> = gql`
  mutation saveHrKarkunDocumentRevisionContent(
    $_id: String!
    $version: Int!
    $englishContent: String
    $urduContent: String
    $inSync: Boolean
  ) {
    saveHrKarkunDocumentRevisionContent(
      _id: $_id
      version: $version
      englishContent: $englishContent
      urduContent: $urduContent
      inSync: $inSync
    ) {
      ...HrKarkunDocumentRevisionFields
      englishContent
      urduContent
      englishUpdatedAt
      urduUpdatedAt
    }
  }
  ${REVISION_FIELDS}
`;

export const REVIEW_HR_KARKUN_DOCUMENT_CONTENT: TypedDocumentNode<
  ReviewHrKarkunDocumentContentMutation,
  ReviewHrKarkunDocumentContentMutationVariables
> = gql`
  mutation reviewHrKarkunDocumentContent($documentId: String!, $content: String!, $language: String) {
    reviewHrKarkunDocumentContent(documentId: $documentId, content: $content, language: $language) {
      review
      warning
    }
  }
`;

/** Queries to refetch after a document changes. */
export const KARKUN_DOCUMENT_REFETCH_QUERIES = [
  'pagedHrKarkunDocuments',
  'hrKarkunDocumentRevisionContent',
  'allHrKarkunDocuments',
  'hrKarkunDocumentById',
  'hrKarkunDocumentAcknowledgementStatus',
  'hrKarkunDocumentsByPersonId',
];
