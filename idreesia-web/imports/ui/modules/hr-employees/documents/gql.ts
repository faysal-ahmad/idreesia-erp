import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AllHrDocumentsQuery,
  AllHrDocumentsQueryVariables,
  ApproveHrDocumentRevisionMutation,
  ApproveHrDocumentRevisionMutationVariables,
  CreateHrDocumentMutation,
  CreateHrDocumentMutationVariables,
  CreateHrDocumentRevisionMutation,
  CreateHrDocumentRevisionMutationVariables,
  DraftHrDocumentContentMutation,
  DraftHrDocumentContentMutationVariables,
  HrDocumentAcknowledgementStatusQuery,
  HrDocumentAcknowledgementStatusQueryVariables,
  HrDocumentByIdQuery,
  HrDocumentByIdQueryVariables,
  HrDocumentFileMarkdownQuery,
  HrDocumentFileMarkdownQueryVariables,
  HrDocumentRevisionContentQuery,
  HrDocumentRevisionContentQueryVariables,
  HrDocumentsByPersonIdQuery,
  HrDocumentsByPersonIdQueryVariables,
  MarkHrDocumentObsoleteMutation,
  MarkHrDocumentObsoleteMutationVariables,
  PagedHrDocumentEmployeesQuery,
  PagedHrDocumentOwnersQuery,
  PagedHrDocumentsQuery,
  PagedHrDocumentsQueryVariables,
  ReactivateHrDocumentMutation,
  ReactivateHrDocumentMutationVariables,
  RecordHrDocumentAcknowledgementsMutation,
  RecordHrDocumentAcknowledgementsMutationVariables,
  RecordHrDocumentReviewMutation,
  RecordHrDocumentReviewMutationVariables,
  RemoveHrDocumentAcknowledgementMutation,
  RemoveHrDocumentAcknowledgementMutationVariables,
  ReturnHrDocumentRevisionMutation,
  ReturnHrDocumentRevisionMutationVariables,
  ReviewHrDocumentContentMutation,
  ReviewHrDocumentContentMutationVariables,
  SaveHrDocumentRevisionContentMutation,
  SaveHrDocumentRevisionContentMutationVariables,
  SetHrDocumentAssignmentsMutation,
  SetHrDocumentAssignmentsMutationVariables,
  SubmitHrDocumentRevisionMutation,
  SubmitHrDocumentRevisionMutationVariables,
  UpdateHrDocumentMutation,
  UpdateHrDocumentMutationVariables,
  UpdateHrDocumentRevisionMutation,
  UpdateHrDocumentRevisionMutationVariables,
  WithdrawHrDocumentRevisionMutation,
  WithdrawHrDocumentRevisionMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

import {
  PICKER_PERSON_FIELDS,
  type PersonSearchSource,
} from '/imports/ui/modules/helpers/controls/person-picker';

const REVISION_FIELDS = gql`
  fragment HrDocumentRevisionFields on HrDocumentRevisionType {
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
    fileCount
    hasContent
    createdAt
    createdBy
    updatedAt
    updatedBy
  }
`;

const DOCUMENT_SUMMARY_FIELDS = gql`
  fragment HrDocumentSummaryFields on HrDocumentType {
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

export const PAGED_HR_DOCUMENTS: TypedDocumentNode<
  PagedHrDocumentsQuery,
  PagedHrDocumentsQueryVariables
> = gql`
  query pagedHrDocuments(
    $text: String
    $category: String
    $status: String
    $reviewDue: Boolean
    $pageIndex: String
    $pageSize: String
  ) {
    pagedHrDocuments(
      text: $text
      category: $category
      status: $status
      reviewDue: $reviewDue
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        ...HrDocumentSummaryFields
      }
    }
  }
  ${DOCUMENT_SUMMARY_FIELDS}
`;

export const ALL_HR_DOCUMENTS: TypedDocumentNode<
  AllHrDocumentsQuery,
  AllHrDocumentsQueryVariables
> = gql`
  query allHrDocuments {
    allHrDocuments {
      _id
      documentNo
      title
    }
  }
`;

export const HR_DOCUMENT_BY_ID: TypedDocumentNode<
  HrDocumentByIdQuery,
  HrDocumentByIdQueryVariables
> = gql`
  query hrDocumentById($_id: String!) {
    hrDocumentById(_id: $_id) {
      ...HrDocumentSummaryFields
      lastReviewedBy
      createdAt
      createdBy
      updatedAt
      updatedBy
      revisions {
        ...HrDocumentRevisionFields
      }
      assignedJobs {
        _id
        name
      }
      assignedPeople {
        _id
        sharedData {
          name
        }
      }
    }
  }
  ${DOCUMENT_SUMMARY_FIELDS}
  ${REVISION_FIELDS}
`;

export const HR_DOCUMENT_ACKNOWLEDGEMENT_STATUS: TypedDocumentNode<
  HrDocumentAcknowledgementStatusQuery,
  HrDocumentAcknowledgementStatusQueryVariables
> = gql`
  query hrDocumentAcknowledgementStatus($documentId: String!) {
    hrDocumentAcknowledgementStatus(documentId: $documentId) {
      personId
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
      acknowledgement {
        _id
        acknowledgedAt
        method
      }
    }
  }
`;

export const HR_DOCUMENTS_BY_PERSON_ID: TypedDocumentNode<
  HrDocumentsByPersonIdQuery,
  HrDocumentsByPersonIdQueryVariables
> = gql`
  query hrDocumentsByPersonId($personId: String!) {
    hrDocumentsByPersonId(personId: $personId) {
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


export const CREATE_HR_DOCUMENT: TypedDocumentNode<
  CreateHrDocumentMutation,
  CreateHrDocumentMutationVariables
> = gql`
  mutation createHrDocument(
    $documentNo: String!
    $title: String!
    $category: String!
    $description: String
    $ownerPersonId: String
    $reviewIntervalMonths: Int!
  ) {
    createHrDocument(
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

export const UPDATE_HR_DOCUMENT: TypedDocumentNode<
  UpdateHrDocumentMutation,
  UpdateHrDocumentMutationVariables
> = gql`
  mutation updateHrDocument(
    $_id: String!
    $version: Int!
    $documentNo: String!
    $title: String!
    $category: String!
    $description: String
    $ownerPersonId: String
    $reviewIntervalMonths: Int!
  ) {
    updateHrDocument(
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

export const MARK_HR_DOCUMENT_OBSOLETE: TypedDocumentNode<
  MarkHrDocumentObsoleteMutation,
  MarkHrDocumentObsoleteMutationVariables
> = gql`
  mutation markHrDocumentObsolete($_id: String!) {
    markHrDocumentObsolete(_id: $_id) {
      _id
    }
  }
`;

export const REACTIVATE_HR_DOCUMENT: TypedDocumentNode<
  ReactivateHrDocumentMutation,
  ReactivateHrDocumentMutationVariables
> = gql`
  mutation reactivateHrDocument($_id: String!) {
    reactivateHrDocument(_id: $_id) {
      _id
    }
  }
`;

export const RECORD_HR_DOCUMENT_REVIEW: TypedDocumentNode<
  RecordHrDocumentReviewMutation,
  RecordHrDocumentReviewMutationVariables
> = gql`
  mutation recordHrDocumentReview($_id: String!, $reviewedOn: String, $remarks: String) {
    recordHrDocumentReview(_id: $_id, reviewedOn: $reviewedOn, remarks: $remarks) {
      _id
    }
  }
`;

export const CREATE_HR_DOCUMENT_REVISION: TypedDocumentNode<
  CreateHrDocumentRevisionMutation,
  CreateHrDocumentRevisionMutationVariables
> = gql`
  mutation createHrDocumentRevision($documentId: String!, $changeSummary: String) {
    createHrDocumentRevision(documentId: $documentId, changeSummary: $changeSummary) {
      ...HrDocumentRevisionFields
    }
  }
  ${REVISION_FIELDS}
`;

export const UPDATE_HR_DOCUMENT_REVISION: TypedDocumentNode<
  UpdateHrDocumentRevisionMutation,
  UpdateHrDocumentRevisionMutationVariables
> = gql`
  mutation updateHrDocumentRevision($_id: String!, $changeSummary: String) {
    updateHrDocumentRevision(_id: $_id, changeSummary: $changeSummary) {
      ...HrDocumentRevisionFields
    }
  }
  ${REVISION_FIELDS}
`;

export const SUBMIT_HR_DOCUMENT_REVISION: TypedDocumentNode<
  SubmitHrDocumentRevisionMutation,
  SubmitHrDocumentRevisionMutationVariables
> = gql`
  mutation submitHrDocumentRevision($_id: String!) {
    submitHrDocumentRevision(_id: $_id) {
      ...HrDocumentRevisionFields
    }
  }
  ${REVISION_FIELDS}
`;

export const WITHDRAW_HR_DOCUMENT_REVISION: TypedDocumentNode<
  WithdrawHrDocumentRevisionMutation,
  WithdrawHrDocumentRevisionMutationVariables
> = gql`
  mutation withdrawHrDocumentRevision($_id: String!) {
    withdrawHrDocumentRevision(_id: $_id) {
      ...HrDocumentRevisionFields
    }
  }
  ${REVISION_FIELDS}
`;

export const RETURN_HR_DOCUMENT_REVISION: TypedDocumentNode<
  ReturnHrDocumentRevisionMutation,
  ReturnHrDocumentRevisionMutationVariables
> = gql`
  mutation returnHrDocumentRevision($_id: String!, $returnReason: String!) {
    returnHrDocumentRevision(_id: $_id, returnReason: $returnReason) {
      ...HrDocumentRevisionFields
    }
  }
  ${REVISION_FIELDS}
`;

export const APPROVE_HR_DOCUMENT_REVISION: TypedDocumentNode<
  ApproveHrDocumentRevisionMutation,
  ApproveHrDocumentRevisionMutationVariables
> = gql`
  mutation approveHrDocumentRevision($_id: String!, $effectiveDate: String) {
    approveHrDocumentRevision(_id: $_id, effectiveDate: $effectiveDate) {
      ...HrDocumentRevisionFields
    }
  }
  ${REVISION_FIELDS}
`;

export const SET_HR_DOCUMENT_ASSIGNMENTS: TypedDocumentNode<
  SetHrDocumentAssignmentsMutation,
  SetHrDocumentAssignmentsMutationVariables
> = gql`
  mutation setHrDocumentAssignments(
    $documentId: String!
    $jobIds: [String]!
    $personIds: [String]!
  ) {
    setHrDocumentAssignments(documentId: $documentId, jobIds: $jobIds, personIds: $personIds) {
      _id
    }
  }
`;

export const RECORD_HR_DOCUMENT_ACKNOWLEDGEMENTS: TypedDocumentNode<
  RecordHrDocumentAcknowledgementsMutation,
  RecordHrDocumentAcknowledgementsMutationVariables
> = gql`
  mutation recordHrDocumentAcknowledgements(
    $documentId: String!
    $personIds: [String]!
    $acknowledgedOn: String
  ) {
    recordHrDocumentAcknowledgements(
      documentId: $documentId
      personIds: $personIds
      acknowledgedOn: $acknowledgedOn
    )
  }
`;

export const REMOVE_HR_DOCUMENT_ACKNOWLEDGEMENT: TypedDocumentNode<
  RemoveHrDocumentAcknowledgementMutation,
  RemoveHrDocumentAcknowledgementMutationVariables
> = gql`
  mutation removeHrDocumentAcknowledgement($_id: String!) {
    removeHrDocumentAcknowledgement(_id: $_id)
  }
`;

const PAGED_HR_DOCUMENT_EMPLOYEES = gql`
  query pagedHrDocumentEmployees(
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedHrDocumentEmployees(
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

/** Current employees, to assign a document to. */
export const hrDocumentEmployeeSource: PersonSearchSource<PagedHrDocumentEmployeesQuery> = {
  query: PAGED_HR_DOCUMENT_EMPLOYEES,
  select: data => data.pagedHrDocumentEmployees,
  description: 'Showing current employees.',
};

const PAGED_HR_DOCUMENT_OWNERS = gql`
  query pagedHrDocumentOwners(
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedHrDocumentOwners(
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
export const hrDocumentOwnerSource: PersonSearchSource<PagedHrDocumentOwnersQuery> = {
  query: PAGED_HR_DOCUMENT_OWNERS,
  select: data => data.pagedHrDocumentOwners,
  description: 'Showing karkuns of Multan.',
};

/** Queries to refetch after a document changes. */
// ---------------------------------------------------------------------------
// A revision's Markdown content
// ---------------------------------------------------------------------------

export const HR_DOCUMENT_REVISION_CONTENT: TypedDocumentNode<
  HrDocumentRevisionContentQuery,
  HrDocumentRevisionContentQueryVariables
> = gql`
  query hrDocumentRevisionContent($_id: String!) {
    hrDocumentRevisionById(_id: $_id) {
      ...HrDocumentRevisionFields
      content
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

export const SAVE_HR_DOCUMENT_REVISION_CONTENT: TypedDocumentNode<
  SaveHrDocumentRevisionContentMutation,
  SaveHrDocumentRevisionContentMutationVariables
> = gql`
  mutation saveHrDocumentRevisionContent($_id: String!, $version: Int!, $content: String) {
    saveHrDocumentRevisionContent(_id: $_id, version: $version, content: $content) {
      ...HrDocumentRevisionFields
      content
    }
  }
  ${REVISION_FIELDS}
`;

export const HR_DOCUMENT_FILE_MARKDOWN: TypedDocumentNode<
  HrDocumentFileMarkdownQuery,
  HrDocumentFileMarkdownQueryVariables
> = gql`
  query hrDocumentFileMarkdown($fileId: String!) {
    hrDocumentFileMarkdown(fileId: $fileId) {
      content
      truncated
      format
    }
  }
`;

export const DRAFT_HR_DOCUMENT_CONTENT: TypedDocumentNode<
  DraftHrDocumentContentMutation,
  DraftHrDocumentContentMutationVariables
> = gql`
  mutation draftHrDocumentContent($documentId: String!, $notes: String, $baseContent: String) {
    draftHrDocumentContent(documentId: $documentId, notes: $notes, baseContent: $baseContent) {
      content
      changeSummary
      warning
    }
  }
`;

export const REVIEW_HR_DOCUMENT_CONTENT: TypedDocumentNode<
  ReviewHrDocumentContentMutation,
  ReviewHrDocumentContentMutationVariables
> = gql`
  mutation reviewHrDocumentContent($documentId: String!, $content: String!) {
    reviewHrDocumentContent(documentId: $documentId, content: $content) {
      review
      warning
    }
  }
`;

export const DOCUMENT_REFETCH_QUERIES = [
  'pagedHrDocuments',
  'hrDocumentRevisionContent',
  'allHrDocuments',
  'hrDocumentById',
  'hrDocumentAcknowledgementStatus',
  'hrDocumentsByPersonId',
];
