import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  ApproveHrSopRuleMutation,
  ApproveHrSopRuleMutationVariables,
  CheckHrSopRulesMutation,
  CheckHrSopRulesMutationVariables,
  CreateHrSopRulesMutation,
  CreateHrSopRulesMutationVariables,
  DeleteHrSopRuleMutation,
  DeleteHrSopRuleMutationVariables,
  DismissHrSopFindingMutation,
  DismissHrSopFindingMutationVariables,
  ExtractHrSopRulesMutation,
  ExtractHrSopRulesMutationVariables,
  HrSopRulesQuery,
  HrSopRulesQueryVariables,
  MarkHrSopRuleReviewedMutation,
  MarkHrSopRuleReviewedMutationVariables,
  PagedHrSopFindingsQuery,
  PagedHrSopFindingsQueryVariables,
  RaiseNcrFromSopFindingMutation,
  RaiseNcrFromSopFindingMutationVariables,
  ReopenHrSopFindingMutation,
  ReopenHrSopFindingMutationVariables,
  RestoreHrSopRuleMutation,
  RestoreHrSopRuleMutationVariables,
  RetireHrSopRuleMutation,
  RetireHrSopRuleMutationVariables,
  TestHrSopRuleMutation,
  TestHrSopRuleMutationVariables,
  UpdateHrSopRuleMutation,
  UpdateHrSopRuleMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const PARAMS_FIELDS = gql`
  fragment HrSopRuleParamsFields on HrSopRuleParamsType {
    jobIds
    documentId
    courseId
    months
    days
    withinDays
    severity
  }
`;

const RULE_FIELDS = gql`
  fragment HrSopRuleFields on HrSopRuleType {
    _id
    documentId
    document {
      _id
      documentNo
      title
    }
    revisionId
    needsReview
    title
    clause
    description
    kind
    checkType
    params {
      ...HrSopRuleParamsFields
    }
    collection
    pipeline
    status
    fromAi
    approvedAt
    approvedBy
    lastRunAt
    lastFindingCount
    lastError
    openFindingCount
    version
    createdAt
    createdBy
    updatedAt
    updatedBy
  }
  ${PARAMS_FIELDS}
`;

export const HR_SOP_RULES: TypedDocumentNode<HrSopRulesQuery, HrSopRulesQueryVariables> = gql`
  query hrSopRules($documentId: String, $status: String) {
    hrSopRules(documentId: $documentId, status: $status) {
      ...HrSopRuleFields
    }
  }
  ${RULE_FIELDS}
`;

export const PAGED_HR_SOP_FINDINGS: TypedDocumentNode<
  PagedHrSopFindingsQuery,
  PagedHrSopFindingsQueryVariables
> = gql`
  query pagedHrSopFindings(
    $documentId: String
    $ruleId: String
    $status: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedHrSopFindings(
      documentId: $documentId
      ruleId: $ruleId
      status: $status
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        _id
        ruleId
        ruleTitle
        documentId
        document {
          _id
          documentNo
          title
        }
        refType
        refId
        label
        details
        status
        firstFoundAt
        lastFoundAt
        dismissedAt
        dismissedBy
        dismissReason
        ncrId
        ncr {
          _id
          ncrNo
          status
        }
      }
    }
  }
`;

export const EXTRACT_HR_SOP_RULES: TypedDocumentNode<
  ExtractHrSopRulesMutation,
  ExtractHrSopRulesMutationVariables
> = gql`
  mutation extractHrSopRules($documentId: String!) {
    extractHrSopRules(documentId: $documentId) {
      warning
      proposals {
        title
        clause
        description
        kind
        checkType
        params {
          ...HrSopRuleParamsFields
        }
        collection
        pipeline
        error
        testCount
      }
    }
  }
  ${PARAMS_FIELDS}
`;

export const CREATE_HR_SOP_RULES: TypedDocumentNode<
  CreateHrSopRulesMutation,
  CreateHrSopRulesMutationVariables
> = gql`
  mutation createHrSopRules($documentId: String!, $rules: [HrSopRuleInput!]!, $fromAi: Boolean) {
    createHrSopRules(documentId: $documentId, rules: $rules, fromAi: $fromAi) {
      ...HrSopRuleFields
    }
  }
  ${RULE_FIELDS}
`;

export const UPDATE_HR_SOP_RULE: TypedDocumentNode<
  UpdateHrSopRuleMutation,
  UpdateHrSopRuleMutationVariables
> = gql`
  mutation updateHrSopRule($_id: String!, $version: Int!, $values: HrSopRuleInput!) {
    updateHrSopRule(_id: $_id, version: $version, values: $values) {
      ...HrSopRuleFields
    }
  }
  ${RULE_FIELDS}
`;

export const TEST_HR_SOP_RULE: TypedDocumentNode<
  TestHrSopRuleMutation,
  TestHrSopRuleMutationVariables
> = gql`
  mutation testHrSopRule($documentId: String!, $values: HrSopRuleInput!) {
    testHrSopRule(documentId: $documentId, values: $values) {
      count
      sample
    }
  }
`;

export const APPROVE_HR_SOP_RULE: TypedDocumentNode<
  ApproveHrSopRuleMutation,
  ApproveHrSopRuleMutationVariables
> = gql`
  mutation approveHrSopRule($_id: String!, $version: Int!) {
    approveHrSopRule(_id: $_id, version: $version) {
      ...HrSopRuleFields
    }
  }
  ${RULE_FIELDS}
`;

export const RETIRE_HR_SOP_RULE: TypedDocumentNode<
  RetireHrSopRuleMutation,
  RetireHrSopRuleMutationVariables
> = gql`
  mutation retireHrSopRule($_id: String!, $version: Int!) {
    retireHrSopRule(_id: $_id, version: $version) {
      ...HrSopRuleFields
    }
  }
  ${RULE_FIELDS}
`;

export const RESTORE_HR_SOP_RULE: TypedDocumentNode<
  RestoreHrSopRuleMutation,
  RestoreHrSopRuleMutationVariables
> = gql`
  mutation restoreHrSopRule($_id: String!, $version: Int!) {
    restoreHrSopRule(_id: $_id, version: $version) {
      ...HrSopRuleFields
    }
  }
  ${RULE_FIELDS}
`;

export const DELETE_HR_SOP_RULE: TypedDocumentNode<
  DeleteHrSopRuleMutation,
  DeleteHrSopRuleMutationVariables
> = gql`
  mutation deleteHrSopRule($_id: String!) {
    deleteHrSopRule(_id: $_id)
  }
`;

export const MARK_HR_SOP_RULE_REVIEWED: TypedDocumentNode<
  MarkHrSopRuleReviewedMutation,
  MarkHrSopRuleReviewedMutationVariables
> = gql`
  mutation markHrSopRuleReviewed($_id: String!, $version: Int!) {
    markHrSopRuleReviewed(_id: $_id, version: $version) {
      ...HrSopRuleFields
    }
  }
  ${RULE_FIELDS}
`;

export const CHECK_HR_SOP_RULES: TypedDocumentNode<
  CheckHrSopRulesMutation,
  CheckHrSopRulesMutationVariables
> = gql`
  mutation checkHrSopRules($ruleId: String) {
    checkHrSopRules(ruleId: $ruleId) {
      rules
      findings
      failed
    }
  }
`;

export const DISMISS_HR_SOP_FINDING: TypedDocumentNode<
  DismissHrSopFindingMutation,
  DismissHrSopFindingMutationVariables
> = gql`
  mutation dismissHrSopFinding($_id: String!, $reason: String) {
    dismissHrSopFinding(_id: $_id, reason: $reason) {
      _id
      status
    }
  }
`;

export const REOPEN_HR_SOP_FINDING: TypedDocumentNode<
  ReopenHrSopFindingMutation,
  ReopenHrSopFindingMutationVariables
> = gql`
  mutation reopenHrSopFinding($_id: String!) {
    reopenHrSopFinding(_id: $_id) {
      _id
      status
    }
  }
`;

export const RAISE_NCR_FROM_SOP_FINDING: TypedDocumentNode<
  RaiseNcrFromSopFindingMutation,
  RaiseNcrFromSopFindingMutationVariables
> = gql`
  mutation raiseNcrFromSopFinding($_id: String!, $severity: String!, $description: String) {
    raiseNcrFromSopFinding(_id: $_id, severity: $severity, description: $description) {
      _id
      ncrNo
    }
  }
`;

/** Queries to refresh after a rule or finding changes. */
export const SOP_REFETCH_QUERIES = ['hrSopRules', 'pagedHrSopFindings', 'qmsDashboard'];
