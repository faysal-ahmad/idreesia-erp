import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AddBonusLineMutation,
  AddBonusLineMutationVariables,
  AllBonusTypesQuery,
  AllBonusTypesQueryVariables,
  ApproveBonusRunMutation,
  ApproveBonusRunMutationVariables,
  BonusLinesByPersonIdQuery,
  BonusLinesByPersonIdQueryVariables,
  BonusRunByIdQuery,
  BonusRunByIdQueryVariables,
  CancelBonusRunMutation,
  CancelBonusRunMutationVariables,
  CreateBonusRunMutation,
  CreateBonusRunMutationVariables,
  CreateBonusTypeMutation,
  CreateBonusTypeMutationVariables,
  MarkBonusRunPaidMutation,
  MarkBonusRunPaidMutationVariables,
  PagedBonusRunsQuery,
  PagedBonusRunsQueryVariables,
  PagedHrBonusEmployeesQuery,
  PayBonusLineSeparatelyMutation,
  PayBonusLineSeparatelyMutationVariables,
  RegenerateBonusRunMutation,
  RegenerateBonusRunMutationVariables,
  RemoveBonusLineMutation,
  RemoveBonusLineMutationVariables,
  RemoveBonusTypeMutation,
  RemoveBonusTypeMutationVariables,
  ReturnBonusRunMutation,
  ReturnBonusRunMutationVariables,
  SubmitBonusRunMutation,
  SubmitBonusRunMutationVariables,
  UpdateBonusLineMutation,
  UpdateBonusLineMutationVariables,
  UpdateBonusRunMutation,
  UpdateBonusRunMutationVariables,
  UpdateBonusTypeMutation,
  UpdateBonusTypeMutationVariables,
  WithdrawBonusRunMutation,
  WithdrawBonusRunMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

import {
  PICKER_PERSON_FIELDS,
  type PersonSearchSource,
} from '/imports/ui/modules/helpers/controls/person-picker';

// ---------------------------------------------------------------------------
// Bonus types
// ---------------------------------------------------------------------------

export const ALL_BONUS_TYPES: TypedDocumentNode<
  AllBonusTypesQuery,
  AllBonusTypesQueryVariables
> = gql`
  query allBonusTypes {
    allBonusTypes {
      _id
      name
      defaultBasis
      defaultValue
      isActive
      usedCount
    }
  }
`;

export const CREATE_BONUS_TYPE: TypedDocumentNode<
  CreateBonusTypeMutation,
  CreateBonusTypeMutationVariables
> = gql`
  mutation createBonusType(
    $name: String!
    $defaultBasis: String!
    $defaultValue: Float!
    $isActive: Boolean!
  ) {
    createBonusType(
      name: $name
      defaultBasis: $defaultBasis
      defaultValue: $defaultValue
      isActive: $isActive
    ) {
      _id
    }
  }
`;

export const UPDATE_BONUS_TYPE: TypedDocumentNode<
  UpdateBonusTypeMutation,
  UpdateBonusTypeMutationVariables
> = gql`
  mutation updateBonusType(
    $_id: String!
    $name: String!
    $defaultBasis: String!
    $defaultValue: Float!
    $isActive: Boolean!
  ) {
    updateBonusType(
      _id: $_id
      name: $name
      defaultBasis: $defaultBasis
      defaultValue: $defaultValue
      isActive: $isActive
    ) {
      _id
    }
  }
`;

export const REMOVE_BONUS_TYPE: TypedDocumentNode<
  RemoveBonusTypeMutation,
  RemoveBonusTypeMutationVariables
> = gql`
  mutation removeBonusType($_id: String!) {
    removeBonusType(_id: $_id)
  }
`;

// ---------------------------------------------------------------------------
// Runs
// ---------------------------------------------------------------------------

const RUN_FIELDS = gql`
  fragment BonusRunFields on BonusRunType {
    _id
    name
    bonusTypeId
    month
    basis
    value
    paymentMode
    salaryMonth
    remarks
    status
    submittedAt
    submittedBy
    returnedAt
    returnedBy
    returnReason
    approvedAt
    approvedBy
    paidOn
    cancelledAt
    cancelledBy
    version
    employees
    total
    createdAt
    createdBy
    updatedAt
    updatedBy
    bonusType {
      _id
      name
    }
  }
`;

export const PAGED_BONUS_RUNS: TypedDocumentNode<
  PagedBonusRunsQuery,
  PagedBonusRunsQueryVariables
> = gql`
  query pagedBonusRuns(
    $bonusTypeId: String
    $year: String
    $statuses: [String]
    $pageIndex: String
    $pageSize: String
  ) {
    pagedBonusRuns(
      bonusTypeId: $bonusTypeId
      year: $year
      statuses: $statuses
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        ...BonusRunFields
      }
    }
  }
  ${RUN_FIELDS}
`;

export const BONUS_RUN_BY_ID: TypedDocumentNode<
  BonusRunByIdQuery,
  BonusRunByIdQueryVariables
> = gql`
  query bonusRunById($_id: String!) {
    bonusRunById(_id: $_id) {
      ...BonusRunFields
      lines {
        _id
        personId
        amount
        basisSalary
        remarks
        salaryId
        paidOn
        person {
          _id
          sharedData {
            name
            parentName
            imageUrl
            imageThumbnailUrl
            cnicNumber
          }
        }
        job {
          _id
          name
        }
      }
    }
  }
  ${RUN_FIELDS}
`;

export const BONUS_LINES_BY_PERSON_ID: TypedDocumentNode<
  BonusLinesByPersonIdQuery,
  BonusLinesByPersonIdQueryVariables
> = gql`
  query bonusLinesByPersonId($personId: String!) {
    bonusLinesByPersonId(personId: $personId) {
      _id
      amount
      remarks
      salaryId
      paidOn
      run {
        _id
        name
        month
        paymentMode
        salaryMonth
        status
      }
    }
  }
`;

export const CREATE_BONUS_RUN: TypedDocumentNode<
  CreateBonusRunMutation,
  CreateBonusRunMutationVariables
> = gql`
  mutation createBonusRun(
    $name: String!
    $bonusTypeId: String!
    $month: String!
    $paymentMode: String!
    $salaryMonth: String
    $remarks: String
  ) {
    createBonusRun(
      name: $name
      bonusTypeId: $bonusTypeId
      month: $month
      paymentMode: $paymentMode
      salaryMonth: $salaryMonth
      remarks: $remarks
    ) {
      _id
    }
  }
`;

export const UPDATE_BONUS_RUN: TypedDocumentNode<
  UpdateBonusRunMutation,
  UpdateBonusRunMutationVariables
> = gql`
  mutation updateBonusRun(
    $_id: String!
    $version: Int!
    $name: String!
    $paymentMode: String!
    $salaryMonth: String
    $remarks: String
  ) {
    updateBonusRun(
      _id: $_id
      version: $version
      name: $name
      paymentMode: $paymentMode
      salaryMonth: $salaryMonth
      remarks: $remarks
    ) {
      _id
    }
  }
`;

export const REGENERATE_BONUS_RUN: TypedDocumentNode<
  RegenerateBonusRunMutation,
  RegenerateBonusRunMutationVariables
> = gql`
  mutation regenerateBonusRun($_id: String!, $version: Int!) {
    regenerateBonusRun(_id: $_id, version: $version) {
      _id
    }
  }
`;

export const ADD_BONUS_LINE: TypedDocumentNode<
  AddBonusLineMutation,
  AddBonusLineMutationVariables
> = gql`
  mutation addBonusLine($runId: String!, $personId: String!, $amount: Float, $remarks: String) {
    addBonusLine(runId: $runId, personId: $personId, amount: $amount, remarks: $remarks) {
      _id
    }
  }
`;

export const UPDATE_BONUS_LINE: TypedDocumentNode<
  UpdateBonusLineMutation,
  UpdateBonusLineMutationVariables
> = gql`
  mutation updateBonusLine($_id: String!, $amount: Float!, $remarks: String) {
    updateBonusLine(_id: $_id, amount: $amount, remarks: $remarks) {
      _id
    }
  }
`;

export const REMOVE_BONUS_LINE: TypedDocumentNode<
  RemoveBonusLineMutation,
  RemoveBonusLineMutationVariables
> = gql`
  mutation removeBonusLine($_id: String!) {
    removeBonusLine(_id: $_id)
  }
`;

export const SUBMIT_BONUS_RUN: TypedDocumentNode<
  SubmitBonusRunMutation,
  SubmitBonusRunMutationVariables
> = gql`
  mutation submitBonusRun($_id: String!) {
    submitBonusRun(_id: $_id) {
      _id
    }
  }
`;

export const WITHDRAW_BONUS_RUN: TypedDocumentNode<
  WithdrawBonusRunMutation,
  WithdrawBonusRunMutationVariables
> = gql`
  mutation withdrawBonusRun($_id: String!) {
    withdrawBonusRun(_id: $_id) {
      _id
    }
  }
`;

export const RETURN_BONUS_RUN: TypedDocumentNode<
  ReturnBonusRunMutation,
  ReturnBonusRunMutationVariables
> = gql`
  mutation returnBonusRun($_id: String!, $returnReason: String!) {
    returnBonusRun(_id: $_id, returnReason: $returnReason) {
      _id
    }
  }
`;

export const APPROVE_BONUS_RUN: TypedDocumentNode<
  ApproveBonusRunMutation,
  ApproveBonusRunMutationVariables
> = gql`
  mutation approveBonusRun($_id: String!) {
    approveBonusRun(_id: $_id) {
      _id
    }
  }
`;

export const MARK_BONUS_RUN_PAID: TypedDocumentNode<
  MarkBonusRunPaidMutation,
  MarkBonusRunPaidMutationVariables
> = gql`
  mutation markBonusRunPaid($_id: String!, $paidOn: String) {
    markBonusRunPaid(_id: $_id, paidOn: $paidOn) {
      _id
    }
  }
`;

export const PAY_BONUS_LINE_SEPARATELY: TypedDocumentNode<
  PayBonusLineSeparatelyMutation,
  PayBonusLineSeparatelyMutationVariables
> = gql`
  mutation payBonusLineSeparately($_id: String!, $paidOn: String) {
    payBonusLineSeparately(_id: $_id, paidOn: $paidOn) {
      _id
    }
  }
`;

export const CANCEL_BONUS_RUN: TypedDocumentNode<
  CancelBonusRunMutation,
  CancelBonusRunMutationVariables
> = gql`
  mutation cancelBonusRun($_id: String!) {
    cancelBonusRun(_id: $_id) {
      _id
    }
  }
`;

// ---------------------------------------------------------------------------
// Employee picker
// ---------------------------------------------------------------------------

const PAGED_HR_BONUS_EMPLOYEES: TypedDocumentNode<PagedHrBonusEmployeesQuery> = gql`
  query pagedHrBonusEmployees(
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedHrBonusEmployees(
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

export const hrBonusEmployeesSource: PersonSearchSource<PagedHrBonusEmployeesQuery> = {
  query: PAGED_HR_BONUS_EMPLOYEES,
  select: data => data.pagedHrBonusEmployees,
  description: 'Showing current employees.',
};

export const BONUS_REFETCH_QUERIES = [
  'pagedBonusRuns',
  'bonusRunById',
  'bonusLinesByPersonId',
  'currentMonthSalaries',
];
