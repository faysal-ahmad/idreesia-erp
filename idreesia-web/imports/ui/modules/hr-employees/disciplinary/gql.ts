import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CloseDisciplinaryActionMutation,
  CloseDisciplinaryActionMutationVariables,
  CreateDisciplinaryActionMutation,
  CreateDisciplinaryActionMutationVariables,
  DisciplinaryActionsByPersonIdQuery,
  DisciplinaryActionsByPersonIdQueryVariables,
  RemoveDisciplinaryActionMutation,
  RemoveDisciplinaryActionMutationVariables,
  UpdateDisciplinaryActionMutation,
  UpdateDisciplinaryActionMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const DISCIPLINARY_FIELDS = gql`
  fragment DisciplinaryActionFields on DisciplinaryActionType {
    _id
    personId
    type
    issuedOn
    reason
    outcome
    ncrId
    status
    closedOn
    closedBy
    fileCount
    ncr {
      _id
      ncrNo
      title
    }
    createdAt
    createdBy
    updatedAt
    updatedBy
  }
`;

export const DISCIPLINARY_ACTIONS_BY_PERSON_ID: TypedDocumentNode<
  DisciplinaryActionsByPersonIdQuery,
  DisciplinaryActionsByPersonIdQueryVariables
> = gql`
  query disciplinaryActionsByPersonId($personId: String!) {
    disciplinaryActionsByPersonId(personId: $personId) {
      ...DisciplinaryActionFields
    }
  }
  ${DISCIPLINARY_FIELDS}
`;

export const CREATE_DISCIPLINARY_ACTION: TypedDocumentNode<
  CreateDisciplinaryActionMutation,
  CreateDisciplinaryActionMutationVariables
> = gql`
  mutation createDisciplinaryAction(
    $personId: String!
    $type: String!
    $issuedOn: String
    $reason: String!
    $ncrId: String
  ) {
    createDisciplinaryAction(
      personId: $personId
      type: $type
      issuedOn: $issuedOn
      reason: $reason
      ncrId: $ncrId
    ) {
      ...DisciplinaryActionFields
    }
  }
  ${DISCIPLINARY_FIELDS}
`;

export const UPDATE_DISCIPLINARY_ACTION: TypedDocumentNode<
  UpdateDisciplinaryActionMutation,
  UpdateDisciplinaryActionMutationVariables
> = gql`
  mutation updateDisciplinaryAction(
    $_id: String!
    $type: String!
    $issuedOn: String
    $reason: String!
    $ncrId: String
  ) {
    updateDisciplinaryAction(
      _id: $_id
      type: $type
      issuedOn: $issuedOn
      reason: $reason
      ncrId: $ncrId
    ) {
      ...DisciplinaryActionFields
    }
  }
  ${DISCIPLINARY_FIELDS}
`;

export const CLOSE_DISCIPLINARY_ACTION: TypedDocumentNode<
  CloseDisciplinaryActionMutation,
  CloseDisciplinaryActionMutationVariables
> = gql`
  mutation closeDisciplinaryAction($_id: String!, $outcome: String!, $closedOn: String) {
    closeDisciplinaryAction(_id: $_id, outcome: $outcome, closedOn: $closedOn) {
      ...DisciplinaryActionFields
    }
  }
  ${DISCIPLINARY_FIELDS}
`;

export const REMOVE_DISCIPLINARY_ACTION: TypedDocumentNode<
  RemoveDisciplinaryActionMutation,
  RemoveDisciplinaryActionMutationVariables
> = gql`
  mutation removeDisciplinaryAction($_id: String!) {
    removeDisciplinaryAction(_id: $_id)
  }
`;
