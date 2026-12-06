import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AllHrKarkunInductionTemplatesQuery,
  AllHrKarkunInductionTemplatesQueryVariables,
  CancelHrKarkunInductionMutation,
  CancelHrKarkunInductionMutationVariables,
  CompleteHrKarkunInductionItemMutation,
  CompleteHrKarkunInductionItemMutationVariables,
  CreateHrKarkunInductionTemplateMutation,
  CreateHrKarkunInductionTemplateMutationVariables,
  HrKarkunInductionQuery,
  HrKarkunInductionQueryVariables,
  RemoveHrKarkunInductionTemplateMutation,
  RemoveHrKarkunInductionTemplateMutationVariables,
  ReopenHrKarkunInductionItemMutation,
  ReopenHrKarkunInductionItemMutationVariables,
  StartHrKarkunInductionMutation,
  StartHrKarkunInductionMutationVariables,
  UpdateHrKarkunInductionTemplateMutation,
  UpdateHrKarkunInductionTemplateMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const TEMPLATE_FIELDS = gql`
  fragment HrKarkunInductionTemplateFields on HrKarkunInductionTemplateType {
    _id
    name
    dutyIds
    isActive
    usedCount
    duties {
      _id
      name
    }
    items {
      _id
      title
      documentId
      courseId
      document {
        _id
        documentNo
        title
      }
      course {
        _id
        title
      }
    }
    createdAt
    createdBy
    updatedAt
    updatedBy
  }
`;

export const ALL_HR_KARKUN_INDUCTION_TEMPLATES: TypedDocumentNode<
  AllHrKarkunInductionTemplatesQuery,
  AllHrKarkunInductionTemplatesQueryVariables
> = gql`
  query allHrKarkunInductionTemplates {
    allHrKarkunInductionTemplates {
      ...HrKarkunInductionTemplateFields
    }
  }
  ${TEMPLATE_FIELDS}
`;

export const CREATE_HR_KARKUN_INDUCTION_TEMPLATE: TypedDocumentNode<
  CreateHrKarkunInductionTemplateMutation,
  CreateHrKarkunInductionTemplateMutationVariables
> = gql`
  mutation createHrKarkunInductionTemplate(
    $name: String!
    $dutyIds: [String]
    $items: [HrKarkunInductionTemplateItemInput]!
    $isActive: Boolean!
  ) {
    createHrKarkunInductionTemplate(
      name: $name
      dutyIds: $dutyIds
      items: $items
      isActive: $isActive
    ) {
      ...HrKarkunInductionTemplateFields
    }
  }
  ${TEMPLATE_FIELDS}
`;

export const UPDATE_HR_KARKUN_INDUCTION_TEMPLATE: TypedDocumentNode<
  UpdateHrKarkunInductionTemplateMutation,
  UpdateHrKarkunInductionTemplateMutationVariables
> = gql`
  mutation updateHrKarkunInductionTemplate(
    $_id: String!
    $name: String!
    $dutyIds: [String]
    $items: [HrKarkunInductionTemplateItemInput]!
    $isActive: Boolean!
  ) {
    updateHrKarkunInductionTemplate(
      _id: $_id
      name: $name
      dutyIds: $dutyIds
      items: $items
      isActive: $isActive
    ) {
      ...HrKarkunInductionTemplateFields
    }
  }
  ${TEMPLATE_FIELDS}
`;

export const REMOVE_HR_KARKUN_INDUCTION_TEMPLATE: TypedDocumentNode<
  RemoveHrKarkunInductionTemplateMutation,
  RemoveHrKarkunInductionTemplateMutationVariables
> = gql`
  mutation removeHrKarkunInductionTemplate($_id: String!) {
    removeHrKarkunInductionTemplate(_id: $_id)
  }
`;

const INDUCTION_FIELDS = gql`
  fragment HrKarkunInductionFields on HrKarkunInductionType {
    _id
    personId
    templateId
    templateName
    startedOn
    status
    completedAt
    version
    items {
      _id
      title
      documentId
      courseId
      completedOn
      completedBy
      remarks
      document {
        _id
        documentNo
        title
      }
      course {
        _id
        title
      }
    }
  }
`;

export const HR_KARKUN_INDUCTION: TypedDocumentNode<
  HrKarkunInductionQuery,
  HrKarkunInductionQueryVariables
> = gql`
  query hrKarkunInduction($personId: String!) {
    hrKarkunInduction(personId: $personId) {
      ...HrKarkunInductionFields
    }
  }
  ${INDUCTION_FIELDS}
`;

export const START_HR_KARKUN_INDUCTION: TypedDocumentNode<
  StartHrKarkunInductionMutation,
  StartHrKarkunInductionMutationVariables
> = gql`
  mutation startHrKarkunInduction($personId: String!, $templateId: String, $startedOn: String) {
    startHrKarkunInduction(personId: $personId, templateId: $templateId, startedOn: $startedOn) {
      ...HrKarkunInductionFields
    }
  }
  ${INDUCTION_FIELDS}
`;

export const COMPLETE_HR_KARKUN_INDUCTION_ITEM: TypedDocumentNode<
  CompleteHrKarkunInductionItemMutation,
  CompleteHrKarkunInductionItemMutationVariables
> = gql`
  mutation completeHrKarkunInductionItem(
    $_id: String!
    $version: Int!
    $itemId: String!
    $completedOn: String
    $remarks: String
  ) {
    completeHrKarkunInductionItem(
      _id: $_id
      version: $version
      itemId: $itemId
      completedOn: $completedOn
      remarks: $remarks
    ) {
      ...HrKarkunInductionFields
    }
  }
  ${INDUCTION_FIELDS}
`;

export const REOPEN_HR_KARKUN_INDUCTION_ITEM: TypedDocumentNode<
  ReopenHrKarkunInductionItemMutation,
  ReopenHrKarkunInductionItemMutationVariables
> = gql`
  mutation reopenHrKarkunInductionItem($_id: String!, $version: Int!, $itemId: String!) {
    reopenHrKarkunInductionItem(_id: $_id, version: $version, itemId: $itemId) {
      ...HrKarkunInductionFields
    }
  }
  ${INDUCTION_FIELDS}
`;

export const CANCEL_HR_KARKUN_INDUCTION: TypedDocumentNode<
  CancelHrKarkunInductionMutation,
  CancelHrKarkunInductionMutationVariables
> = gql`
  mutation cancelHrKarkunInduction($_id: String!) {
    cancelHrKarkunInduction(_id: $_id) {
      ...HrKarkunInductionFields
    }
  }
  ${INDUCTION_FIELDS}
`;
