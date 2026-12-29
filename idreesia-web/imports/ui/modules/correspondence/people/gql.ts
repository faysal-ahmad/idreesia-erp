import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CorrespondencePersonByIdQuery,
  CorrespondencePersonByIdQueryVariables,
  PagedCorrespondencePeopleQuery,
  PagedCorrespondencePeopleQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const PAGED_CORRESPONDENCE_PEOPLE: TypedDocumentNode<
  PagedCorrespondencePeopleQuery,
  PagedCorrespondencePeopleQueryVariables
> = gql`
  query pagedCorrespondencePeople($searchText: String, $pageIndex: String, $pageSize: String) {
    pagedCorrespondencePeople(searchText: $searchText, pageIndex: $pageIndex, pageSize: $pageSize) {
      totalResults
      data {
        _id
        name
        mobileNumber
        landlineNumber
        cnicNumber
        city
        country
        conversationCount
      }
    }
  }
`;

export const CORRESPONDENCE_PERSON_BY_ID: TypedDocumentNode<
  CorrespondencePersonByIdQuery,
  CorrespondencePersonByIdQueryVariables
> = gql`
  query correspondencePersonById($_id: String!) {
    correspondencePersonById(_id: $_id) {
      _id
      name
      mobileNumber
      landlineNumber
      cnicNumber
      city
      country
    }
  }
`;
