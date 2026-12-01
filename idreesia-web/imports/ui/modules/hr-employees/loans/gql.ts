import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  ApproveHrLoanMutation,
  ApproveHrLoanMutationVariables,
  ApproveHrLoanWriteOffMutation,
  ApproveHrLoanWriteOffMutationVariables,
  CancelHrLoanMutation,
  CancelHrLoanMutationVariables,
  CancelHrLoanWriteOffMutation,
  CancelHrLoanWriteOffMutationVariables,
  DisburseHrLoanMutation,
  DisburseHrLoanMutationVariables,
  HrLoanByIdQuery,
  HrLoanByIdQueryVariables,
  HrLoansByPersonIdQuery,
  HrLoansByPersonIdQueryVariables,
  HrLoanWriteOffByIdQuery,
  HrLoanWriteOffByIdQueryVariables,
  HrPersonLoanSummaryQuery,
  HrPersonLoanSummaryQueryVariables,
  PagedHrLoanEmployeesQuery,
  PagedHrLoansQuery,
  PagedHrLoansQueryVariables,
  PagedHrLoanWriteOffsQuery,
  PagedHrLoanWriteOffsQueryVariables,
  RecordHrLoanRepaymentMutation,
  RecordHrLoanRepaymentMutationVariables,
  RejectHrLoanMutation,
  RejectHrLoanMutationVariables,
  RejectHrLoanWriteOffMutation,
  RejectHrLoanWriteOffMutationVariables,
  RequestHrLoanMutation,
  RequestHrLoanMutationVariables,
  RequestHrLoanWriteOffMutation,
  RequestHrLoanWriteOffMutationVariables,
  RescheduleHrLoanMutation,
  RescheduleHrLoanMutationVariables,
  UpdateHrLoanRequestMutation,
  UpdateHrLoanRequestMutationVariables,
  UpdateHrLoanWriteOffMutation,
  UpdateHrLoanWriteOffMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

import {
  PICKER_PERSON_FIELDS,
  type PersonSearchSource,
} from '/imports/ui/modules/helpers/controls/person-picker';

const PERSON_FIELDS = gql`
  fragment HrLoanPersonFields on HrEmployeeType {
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
`;

const LOAN_FIELDS = gql`
  fragment HrLoanFields on HrLoanType {
    _id
    personId
    loanType
    amount
    installmentAmount
    startMonth
    reason
    status
    approvedAt
    approvedBy
    rejectedAt
    rejectedBy
    rejectionReason
    cancelledAt
    cancelledBy
    disbursedOn
    disbursedBy
    settledOn
    writtenOffAt
    writtenOffBy
    isLegacy
    version
    outstanding
    createdAt
    createdBy
    updatedAt
    updatedBy
    person {
      ...HrLoanPersonFields
    }
  }
  ${PERSON_FIELDS}
`;

const WRITE_OFF_FIELDS = gql`
  fragment HrLoanWriteOffFields on HrLoanWriteOffType {
    _id
    loanId
    personId
    amount
    reason
    status
    approvedAt
    approvedBy
    rejectedAt
    rejectedBy
    rejectionReason
    cancelledAt
    cancelledBy
    version
    createdAt
    createdBy
    updatedAt
    updatedBy
  }
`;

// ---------------------------------------------------------------------------
// Loans
// ---------------------------------------------------------------------------

export const PAGED_HR_LOANS: TypedDocumentNode<
  PagedHrLoansQuery,
  PagedHrLoansQueryVariables
> = gql`
  query pagedHrLoans(
    $personId: String
    $loanType: String
    $statuses: [String]
    $pageIndex: String
    $pageSize: String
  ) {
    pagedHrLoans(
      personId: $personId
      loanType: $loanType
      statuses: $statuses
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        ...HrLoanFields
      }
    }
  }
  ${LOAN_FIELDS}
`;

export const HR_LOAN_BY_ID: TypedDocumentNode<
  HrLoanByIdQuery,
  HrLoanByIdQueryVariables
> = gql`
  query hrLoanById($_id: String!) {
    hrLoanById(_id: $_id) {
      ...HrLoanFields
      transactions {
        _id
        month
        date
        type
        amount
        source
        salaryId
        remarks
      }
      writeOffs {
        ...HrLoanWriteOffFields
      }
    }
  }
  ${LOAN_FIELDS}
  ${WRITE_OFF_FIELDS}
`;

export const HR_LOANS_BY_PERSON_ID: TypedDocumentNode<
  HrLoansByPersonIdQuery,
  HrLoansByPersonIdQueryVariables
> = gql`
  query hrLoansByPersonId($personId: String!) {
    hrLoansByPersonId(personId: $personId) {
      ...HrLoanFields
    }
  }
  ${LOAN_FIELDS}
`;

export const HR_PERSON_LOAN_SUMMARY: TypedDocumentNode<
  HrPersonLoanSummaryQuery,
  HrPersonLoanSummaryQueryVariables
> = gql`
  query hrPersonLoanSummary($personId: String!) {
    hrPersonLoanSummary(personId: $personId) {
      personId
      outstanding
      activeLoans
    }
  }
`;

export const REQUEST_HR_LOAN: TypedDocumentNode<
  RequestHrLoanMutation,
  RequestHrLoanMutationVariables
> = gql`
  mutation requestHrLoan(
    $personId: String!
    $loanType: String!
    $amount: Float!
    $installmentAmount: Float
    $startMonth: String
    $reason: String
  ) {
    requestHrLoan(
      personId: $personId
      loanType: $loanType
      amount: $amount
      installmentAmount: $installmentAmount
      startMonth: $startMonth
      reason: $reason
    ) {
      _id
    }
  }
`;

export const UPDATE_HR_LOAN_REQUEST: TypedDocumentNode<
  UpdateHrLoanRequestMutation,
  UpdateHrLoanRequestMutationVariables
> = gql`
  mutation updateHrLoanRequest(
    $_id: String!
    $version: Int!
    $loanType: String!
    $amount: Float!
    $installmentAmount: Float
    $startMonth: String
    $reason: String
  ) {
    updateHrLoanRequest(
      _id: $_id
      version: $version
      loanType: $loanType
      amount: $amount
      installmentAmount: $installmentAmount
      startMonth: $startMonth
      reason: $reason
    ) {
      _id
    }
  }
`;

export const APPROVE_HR_LOAN: TypedDocumentNode<
  ApproveHrLoanMutation,
  ApproveHrLoanMutationVariables
> = gql`
  mutation approveHrLoan($_id: String!) {
    approveHrLoan(_id: $_id) {
      _id
    }
  }
`;

export const REJECT_HR_LOAN: TypedDocumentNode<
  RejectHrLoanMutation,
  RejectHrLoanMutationVariables
> = gql`
  mutation rejectHrLoan($_id: String!, $rejectionReason: String) {
    rejectHrLoan(_id: $_id, rejectionReason: $rejectionReason) {
      _id
    }
  }
`;

export const CANCEL_HR_LOAN: TypedDocumentNode<
  CancelHrLoanMutation,
  CancelHrLoanMutationVariables
> = gql`
  mutation cancelHrLoan($_id: String!) {
    cancelHrLoan(_id: $_id) {
      _id
    }
  }
`;

export const DISBURSE_HR_LOAN: TypedDocumentNode<
  DisburseHrLoanMutation,
  DisburseHrLoanMutationVariables
> = gql`
  mutation disburseHrLoan($_id: String!, $disbursedOn: String!, $startMonth: String) {
    disburseHrLoan(_id: $_id, disbursedOn: $disbursedOn, startMonth: $startMonth) {
      _id
    }
  }
`;

export const RECORD_HR_LOAN_REPAYMENT: TypedDocumentNode<
  RecordHrLoanRepaymentMutation,
  RecordHrLoanRepaymentMutationVariables
> = gql`
  mutation recordHrLoanRepayment(
    $_id: String!
    $amount: Float!
    $date: String!
    $remarks: String
  ) {
    recordHrLoanRepayment(_id: $_id, amount: $amount, date: $date, remarks: $remarks) {
      _id
    }
  }
`;

export const RESCHEDULE_HR_LOAN: TypedDocumentNode<
  RescheduleHrLoanMutation,
  RescheduleHrLoanMutationVariables
> = gql`
  mutation rescheduleHrLoan(
    $_id: String!
    $version: Int!
    $installmentAmount: Float!
    $startMonth: String!
  ) {
    rescheduleHrLoan(
      _id: $_id
      version: $version
      installmentAmount: $installmentAmount
      startMonth: $startMonth
    ) {
      _id
    }
  }
`;

// ---------------------------------------------------------------------------
// Write-offs
// ---------------------------------------------------------------------------

export const PAGED_HR_LOAN_WRITE_OFFS: TypedDocumentNode<
  PagedHrLoanWriteOffsQuery,
  PagedHrLoanWriteOffsQueryVariables
> = gql`
  query pagedHrLoanWriteOffs(
    $personId: String
    $statuses: [String]
    $fromDate: String
    $toDate: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedHrLoanWriteOffs(
      personId: $personId
      statuses: $statuses
      fromDate: $fromDate
      toDate: $toDate
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        ...HrLoanWriteOffFields
        person {
          ...HrLoanPersonFields
        }
        loan {
          _id
          loanType
          amount
          outstanding
        }
      }
    }
  }
  ${WRITE_OFF_FIELDS}
  ${PERSON_FIELDS}
`;

export const HR_LOAN_WRITE_OFF_BY_ID: TypedDocumentNode<
  HrLoanWriteOffByIdQuery,
  HrLoanWriteOffByIdQueryVariables
> = gql`
  query hrLoanWriteOffById($_id: String!) {
    hrLoanWriteOffById(_id: $_id) {
      ...HrLoanWriteOffFields
      person {
        ...HrLoanPersonFields
      }
      loan {
        ...HrLoanFields
        transactions {
          _id
          month
          date
          type
          amount
          source
          salaryId
          remarks
        }
      }
    }
  }
  ${WRITE_OFF_FIELDS}
  ${LOAN_FIELDS}
`;

export const REQUEST_HR_LOAN_WRITE_OFF: TypedDocumentNode<
  RequestHrLoanWriteOffMutation,
  RequestHrLoanWriteOffMutationVariables
> = gql`
  mutation requestHrLoanWriteOff($loanId: String!, $amount: Float!, $reason: String!) {
    requestHrLoanWriteOff(loanId: $loanId, amount: $amount, reason: $reason) {
      _id
    }
  }
`;

export const UPDATE_HR_LOAN_WRITE_OFF: TypedDocumentNode<
  UpdateHrLoanWriteOffMutation,
  UpdateHrLoanWriteOffMutationVariables
> = gql`
  mutation updateHrLoanWriteOff(
    $_id: String!
    $version: Int!
    $amount: Float!
    $reason: String!
  ) {
    updateHrLoanWriteOff(_id: $_id, version: $version, amount: $amount, reason: $reason) {
      _id
    }
  }
`;

export const APPROVE_HR_LOAN_WRITE_OFF: TypedDocumentNode<
  ApproveHrLoanWriteOffMutation,
  ApproveHrLoanWriteOffMutationVariables
> = gql`
  mutation approveHrLoanWriteOff($_id: String!) {
    approveHrLoanWriteOff(_id: $_id) {
      _id
    }
  }
`;

export const REJECT_HR_LOAN_WRITE_OFF: TypedDocumentNode<
  RejectHrLoanWriteOffMutation,
  RejectHrLoanWriteOffMutationVariables
> = gql`
  mutation rejectHrLoanWriteOff($_id: String!, $rejectionReason: String) {
    rejectHrLoanWriteOff(_id: $_id, rejectionReason: $rejectionReason) {
      _id
    }
  }
`;

export const CANCEL_HR_LOAN_WRITE_OFF: TypedDocumentNode<
  CancelHrLoanWriteOffMutation,
  CancelHrLoanWriteOffMutationVariables
> = gql`
  mutation cancelHrLoanWriteOff($_id: String!) {
    cancelHrLoanWriteOff(_id: $_id) {
      _id
    }
  }
`;

// ---------------------------------------------------------------------------
// Employee picker
// ---------------------------------------------------------------------------

const PAGED_HR_LOAN_EMPLOYEES: TypedDocumentNode<PagedHrLoanEmployeesQuery> = gql`
  query pagedHrLoanEmployees(
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedHrLoanEmployees(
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

export const hrLoanEmployeesSource: PersonSearchSource<PagedHrLoanEmployeesQuery> = {
  query: PAGED_HR_LOAN_EMPLOYEES,
  select: data => data.pagedHrLoanEmployees,
  description: 'Showing current employees.',
};

export const LOAN_REFETCH_QUERIES = [
  'pagedHrLoans',
  'hrLoanById',
  'hrLoansByPersonId',
  'hrPersonLoanSummary',
  'pagedHrLoanWriteOffs',
  'hrLoanWriteOffById',
];
