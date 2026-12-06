import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AllInductionTemplatesQuery,
  AllInductionTemplatesQueryVariables,
  CompleteInductionItemMutation,
  CompleteInductionItemMutationVariables,
  CreateInductionTemplateMutation,
  CreateInductionTemplateMutationVariables,
  EmployeeInductionQuery,
  EmployeeInductionQueryVariables,
  RemoveInductionTemplateMutation,
  RemoveInductionTemplateMutationVariables,
  ReopenInductionItemMutation,
  ReopenInductionItemMutationVariables,
  StartInductionMutation,
  StartInductionMutationVariables,
  UpdateInductionTemplateMutation,
  UpdateInductionTemplateMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const TEMPLATE_FIELDS = gql`
  fragment InductionTemplateFields on InductionTemplateType {
    _id
    name
    jobIds
    isActive
    usedCount
    jobs {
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

export const ALL_INDUCTION_TEMPLATES: TypedDocumentNode<
  AllInductionTemplatesQuery,
  AllInductionTemplatesQueryVariables
> = gql`
  query allInductionTemplates {
    allInductionTemplates {
      ...InductionTemplateFields
    }
  }
  ${TEMPLATE_FIELDS}
`;

export const CREATE_INDUCTION_TEMPLATE: TypedDocumentNode<
  CreateInductionTemplateMutation,
  CreateInductionTemplateMutationVariables
> = gql`
  mutation createInductionTemplate(
    $name: String!
    $jobIds: [String]
    $items: [InductionTemplateItemInput]!
    $isActive: Boolean!
  ) {
    createInductionTemplate(name: $name, jobIds: $jobIds, items: $items, isActive: $isActive) {
      ...InductionTemplateFields
    }
  }
  ${TEMPLATE_FIELDS}
`;

export const UPDATE_INDUCTION_TEMPLATE: TypedDocumentNode<
  UpdateInductionTemplateMutation,
  UpdateInductionTemplateMutationVariables
> = gql`
  mutation updateInductionTemplate(
    $_id: String!
    $name: String!
    $jobIds: [String]
    $items: [InductionTemplateItemInput]!
    $isActive: Boolean!
  ) {
    updateInductionTemplate(
      _id: $_id
      name: $name
      jobIds: $jobIds
      items: $items
      isActive: $isActive
    ) {
      ...InductionTemplateFields
    }
  }
  ${TEMPLATE_FIELDS}
`;

export const REMOVE_INDUCTION_TEMPLATE: TypedDocumentNode<
  RemoveInductionTemplateMutation,
  RemoveInductionTemplateMutationVariables
> = gql`
  mutation removeInductionTemplate($_id: String!) {
    removeInductionTemplate(_id: $_id)
  }
`;

const INDUCTION_FIELDS = gql`
  fragment InductionFields on InductionType {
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

export const EMPLOYEE_INDUCTION: TypedDocumentNode<
  EmployeeInductionQuery,
  EmployeeInductionQueryVariables
> = gql`
  query employeeInduction($personId: String!) {
    employeeInduction(personId: $personId) {
      ...InductionFields
    }
  }
  ${INDUCTION_FIELDS}
`;

export const START_INDUCTION: TypedDocumentNode<
  StartInductionMutation,
  StartInductionMutationVariables
> = gql`
  mutation startInduction($personId: String!, $templateId: String, $startedOn: String) {
    startInduction(personId: $personId, templateId: $templateId, startedOn: $startedOn) {
      ...InductionFields
    }
  }
  ${INDUCTION_FIELDS}
`;

export const COMPLETE_INDUCTION_ITEM: TypedDocumentNode<
  CompleteInductionItemMutation,
  CompleteInductionItemMutationVariables
> = gql`
  mutation completeInductionItem(
    $_id: String!
    $itemId: String!
    $completedOn: String
    $remarks: String
  ) {
    completeInductionItem(_id: $_id, itemId: $itemId, completedOn: $completedOn, remarks: $remarks) {
      ...InductionFields
    }
  }
  ${INDUCTION_FIELDS}
`;

export const REOPEN_INDUCTION_ITEM: TypedDocumentNode<
  ReopenInductionItemMutation,
  ReopenInductionItemMutationVariables
> = gql`
  mutation reopenInductionItem($_id: String!, $itemId: String!) {
    reopenInductionItem(_id: $_id, itemId: $itemId) {
      ...InductionFields
    }
  }
  ${INDUCTION_FIELDS}
`;
