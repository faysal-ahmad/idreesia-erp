import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  ApproveHrKarkunSopRuleMutation,
  ApproveHrKarkunSopRuleMutationVariables,
  CheckHrKarkunSopRulesMutation,
  CheckHrKarkunSopRulesMutationVariables,
  CreateHrKarkunSopRulesMutation,
  CreateHrKarkunSopRulesMutationVariables,
  DeleteHrKarkunSopRuleMutation,
  DeleteHrKarkunSopRuleMutationVariables,
  DismissHrKarkunSopFindingMutation,
  DismissHrKarkunSopFindingMutationVariables,
  ExtractHrKarkunSopRulesMutation,
  ExtractHrKarkunSopRulesMutationVariables,
  HrKarkunSopRulesQuery,
  HrKarkunSopRulesQueryVariables,
  MarkHrKarkunSopRuleReviewedMutation,
  MarkHrKarkunSopRuleReviewedMutationVariables,
  PagedHrKarkunSopFindingsQuery,
  PagedHrKarkunSopFindingsQueryVariables,
  RaiseKarkunNcrFromSopFindingMutation,
  RaiseKarkunNcrFromSopFindingMutationVariables,
  ReopenHrKarkunSopFindingMutation,
  ReopenHrKarkunSopFindingMutationVariables,
  RestoreHrKarkunSopRuleMutation,
  RestoreHrKarkunSopRuleMutationVariables,
  RetireHrKarkunSopRuleMutation,
  RetireHrKarkunSopRuleMutationVariables,
  TestHrKarkunSopRuleMutation,
  TestHrKarkunSopRuleMutationVariables,
  UpdateHrKarkunSopRuleMutation,
  UpdateHrKarkunSopRuleMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const PARAMS_FIELDS = gql`
  fragment HrKarkunSopRuleParamsFields on HrKarkunSopRuleParamsType {
    dutyIds
    documentId
    courseId
    months
    days
    severity
  }
`;

const RULE_FIELDS = gql`
  fragment HrKarkunSopRuleFields on HrKarkunSopRuleType {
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
      ...HrKarkunSopRuleParamsFields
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

export const HR_KARKUN_SOP_RULES: TypedDocumentNode<HrKarkunSopRulesQuery, HrKarkunSopRulesQueryVariables> = gql`
  query hrKarkunSopRules($documentId: String, $status: String) {
    hrKarkunSopRules(documentId: $documentId, status: $status) {
      ...HrKarkunSopRuleFields
    }
  }
  ${RULE_FIELDS}
`;

export const PAGED_HR_KARKUN_SOP_FINDINGS: TypedDocumentNode<
  PagedHrKarkunSopFindingsQuery,
  PagedHrKarkunSopFindingsQueryVariables
> = gql`
  query pagedHrKarkunSopFindings(
    $documentId: String
    $ruleId: String
    $status: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedHrKarkunSopFindings(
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

export const EXTRACT_HR_KARKUN_SOP_RULES: TypedDocumentNode<
  ExtractHrKarkunSopRulesMutation,
  ExtractHrKarkunSopRulesMutationVariables
> = gql`
  mutation extractHrKarkunSopRules($documentId: String!) {
    extractHrKarkunSopRules(documentId: $documentId) {
      warning
      proposals {
        title
        clause
        description
        kind
        checkType
        params {
          ...HrKarkunSopRuleParamsFields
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

export const CREATE_HR_KARKUN_SOP_RULES: TypedDocumentNode<
  CreateHrKarkunSopRulesMutation,
  CreateHrKarkunSopRulesMutationVariables
> = gql`
  mutation createHrKarkunSopRules($documentId: String!, $rules: [HrKarkunSopRuleInput!]!, $fromAi: Boolean) {
    createHrKarkunSopRules(documentId: $documentId, rules: $rules, fromAi: $fromAi) {
      ...HrKarkunSopRuleFields
    }
  }
  ${RULE_FIELDS}
`;

export const UPDATE_HR_KARKUN_SOP_RULE: TypedDocumentNode<
  UpdateHrKarkunSopRuleMutation,
  UpdateHrKarkunSopRuleMutationVariables
> = gql`
  mutation updateHrKarkunSopRule($_id: String!, $version: Int!, $values: HrKarkunSopRuleInput!) {
    updateHrKarkunSopRule(_id: $_id, version: $version, values: $values) {
      ...HrKarkunSopRuleFields
    }
  }
  ${RULE_FIELDS}
`;

export const TEST_HR_KARKUN_SOP_RULE: TypedDocumentNode<
  TestHrKarkunSopRuleMutation,
  TestHrKarkunSopRuleMutationVariables
> = gql`
  mutation testHrKarkunSopRule($documentId: String!, $values: HrKarkunSopRuleInput!) {
    testHrKarkunSopRule(documentId: $documentId, values: $values) {
      count
      sample
    }
  }
`;

export const APPROVE_HR_KARKUN_SOP_RULE: TypedDocumentNode<
  ApproveHrKarkunSopRuleMutation,
  ApproveHrKarkunSopRuleMutationVariables
> = gql`
  mutation approveHrKarkunSopRule($_id: String!, $version: Int!) {
    approveHrKarkunSopRule(_id: $_id, version: $version) {
      ...HrKarkunSopRuleFields
    }
  }
  ${RULE_FIELDS}
`;

export const RETIRE_HR_KARKUN_SOP_RULE: TypedDocumentNode<
  RetireHrKarkunSopRuleMutation,
  RetireHrKarkunSopRuleMutationVariables
> = gql`
  mutation retireHrKarkunSopRule($_id: String!, $version: Int!) {
    retireHrKarkunSopRule(_id: $_id, version: $version) {
      ...HrKarkunSopRuleFields
    }
  }
  ${RULE_FIELDS}
`;

export const RESTORE_HR_KARKUN_SOP_RULE: TypedDocumentNode<
  RestoreHrKarkunSopRuleMutation,
  RestoreHrKarkunSopRuleMutationVariables
> = gql`
  mutation restoreHrKarkunSopRule($_id: String!, $version: Int!) {
    restoreHrKarkunSopRule(_id: $_id, version: $version) {
      ...HrKarkunSopRuleFields
    }
  }
  ${RULE_FIELDS}
`;

export const DELETE_HR_KARKUN_SOP_RULE: TypedDocumentNode<
  DeleteHrKarkunSopRuleMutation,
  DeleteHrKarkunSopRuleMutationVariables
> = gql`
  mutation deleteHrKarkunSopRule($_id: String!) {
    deleteHrKarkunSopRule(_id: $_id)
  }
`;

export const MARK_HR_KARKUN_SOP_RULE_REVIEWED: TypedDocumentNode<
  MarkHrKarkunSopRuleReviewedMutation,
  MarkHrKarkunSopRuleReviewedMutationVariables
> = gql`
  mutation markHrKarkunSopRuleReviewed($_id: String!, $version: Int!) {
    markHrKarkunSopRuleReviewed(_id: $_id, version: $version) {
      ...HrKarkunSopRuleFields
    }
  }
  ${RULE_FIELDS}
`;

export const CHECK_HR_KARKUN_SOP_RULES: TypedDocumentNode<
  CheckHrKarkunSopRulesMutation,
  CheckHrKarkunSopRulesMutationVariables
> = gql`
  mutation checkHrKarkunSopRules($ruleId: String) {
    checkHrKarkunSopRules(ruleId: $ruleId) {
      rules
      findings
      failed
    }
  }
`;

export const DISMISS_HR_KARKUN_SOP_FINDING: TypedDocumentNode<
  DismissHrKarkunSopFindingMutation,
  DismissHrKarkunSopFindingMutationVariables
> = gql`
  mutation dismissHrKarkunSopFinding($_id: String!, $reason: String) {
    dismissHrKarkunSopFinding(_id: $_id, reason: $reason) {
      _id
      status
    }
  }
`;

export const REOPEN_HR_KARKUN_SOP_FINDING: TypedDocumentNode<
  ReopenHrKarkunSopFindingMutation,
  ReopenHrKarkunSopFindingMutationVariables
> = gql`
  mutation reopenHrKarkunSopFinding($_id: String!) {
    reopenHrKarkunSopFinding(_id: $_id) {
      _id
      status
    }
  }
`;

export const RAISE_KARKUN_NCR_FROM_SOP_FINDING: TypedDocumentNode<
  RaiseKarkunNcrFromSopFindingMutation,
  RaiseKarkunNcrFromSopFindingMutationVariables
> = gql`
  mutation raiseKarkunNcrFromSopFinding($_id: String!, $severity: String!, $description: String) {
    raiseKarkunNcrFromSopFinding(_id: $_id, severity: $severity, description: $description) {
      _id
      ncrNo
    }
  }
`;

/** Queries to refresh after a rule or finding changes. */
export const SOP_REFETCH_QUERIES = ['hrKarkunSopRules', 'pagedHrKarkunSopFindings', 'hrKarkunQmsDashboard'];
