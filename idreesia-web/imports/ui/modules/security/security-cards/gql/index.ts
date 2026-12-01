import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  GenerateSecurityCardsMutation,
  GenerateSecurityCardsMutationVariables,
  PagedSecurityCardPeopleQuery,
  PagedSecurityCardPeopleQueryVariables,
  SecurityCardsQuery,
  SecurityCardsQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

const SecurityCardPersonFields = gql`
  fragment SecurityCardPersonFields on SecurityCardPersonType {
    _id
    name
    imageUrl
    imageThumbnailUrl
    bloodGroup
    dutyNames
    jobName
    cardBarcodeId
    cardBarcodeGeneratedAt
  }
`;

export const PAGED_SECURITY_CARD_PEOPLE: TypedDocumentNode<
  PagedSecurityCardPeopleQuery,
  PagedSecurityCardPeopleQueryVariables
> = gql`
  query pagedSecurityCardPeople($kind: String!, $filter: SecurityCardPeopleFilter) {
    pagedSecurityCardPeople(kind: $kind, filter: $filter) {
      totalResults
      data {
        ...SecurityCardPersonFields
      }
    }
  }
  ${SecurityCardPersonFields}
`;

export const GENERATE_SECURITY_CARDS: TypedDocumentNode<
  GenerateSecurityCardsMutation,
  GenerateSecurityCardsMutationVariables
> = gql`
  mutation generateSecurityCards($kind: String!, $personIds: [String!]!) {
    generateSecurityCards(kind: $kind, personIds: $personIds) {
      ...SecurityCardPersonFields
    }
  }
  ${SecurityCardPersonFields}
`;

export const SECURITY_CARDS: TypedDocumentNode<
  SecurityCardsQuery,
  SecurityCardsQueryVariables
> = gql`
  query securityCards(
    $kind: String!
    $cardType: String!
    $personIds: [String!]!
    $dutyId: String
    $dutyShiftId: String
  ) {
    securityCards(
      kind: $kind
      cardType: $cardType
      personIds: $personIds
      dutyId: $dutyId
      dutyShiftId: $dutyShiftId
    ) {
      meetingDate
      cards {
        _id
        name
        imageUrl
        bloodGroup
        roleName
        shiftNames
        percentage
        barcodeId
      }
    }
  }
`;
