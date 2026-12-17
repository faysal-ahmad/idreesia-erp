import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AddMehfilCoordinationTeamMemberMutation,
  AddMehfilCoordinationTeamMemberMutationVariables,
  AllMehfilCoordinationTeamMembersQuery,
  AllMehfilCoordinationTeamMembersQueryVariables,
  PagedMehfilCoordinationTeamKarkunsQuery,
  PagedMehfilCoordinationTeamKarkunsQueryVariables,
  RemoveMehfilCoordinationTeamMemberMutation,
  RemoveMehfilCoordinationTeamMemberMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

import {
  PICKER_PERSON_FIELDS,
  type PersonSearchSource,
} from '/imports/ui/modules/helpers/controls/person-picker';

export const ALL_TEAM_MEMBERS: TypedDocumentNode<
  AllMehfilCoordinationTeamMembersQuery,
  AllMehfilCoordinationTeamMembersQueryVariables
> = gql`
  query allMehfilCoordinationTeamMembers {
    allMehfilCoordinationTeamMembers {
      _id
      personId
      createdAt
      person {
        _id
        isKarkun
        deletedAt
        sharedData {
          name
          contactNumber1
          contactNumber2
          imageUrl
          imageThumbnailUrl
        }
        karkunData {
          cityLocation {
            _id
            name
          }
          mehfilLocation {
            _id
            name
          }
        }
      }
    }
  }
`;

const PAGED_TEAM_KARKUNS: TypedDocumentNode<
  PagedMehfilCoordinationTeamKarkunsQuery,
  PagedMehfilCoordinationTeamKarkunsQueryVariables
> = gql`
  query pagedMehfilCoordinationTeamKarkuns(
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedMehfilCoordinationTeamKarkuns(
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

/** The karkuns the Add Member drawer can pick from. */
export const teamKarkunSource: PersonSearchSource<PagedMehfilCoordinationTeamKarkunsQuery> = {
  query: PAGED_TEAM_KARKUNS,
  select: data => data.pagedMehfilCoordinationTeamKarkuns,
  description: 'Showing karkuns from any city.',
};

export const ADD_TEAM_MEMBER: TypedDocumentNode<
  AddMehfilCoordinationTeamMemberMutation,
  AddMehfilCoordinationTeamMemberMutationVariables
> = gql`
  mutation addMehfilCoordinationTeamMember($personId: String!) {
    addMehfilCoordinationTeamMember(personId: $personId) {
      _id
      personId
    }
  }
`;

export const REMOVE_TEAM_MEMBER: TypedDocumentNode<
  RemoveMehfilCoordinationTeamMemberMutation,
  RemoveMehfilCoordinationTeamMemberMutationVariables
> = gql`
  mutation removeMehfilCoordinationTeamMember($personId: String!) {
    removeMehfilCoordinationTeamMember(personId: $personId)
  }
`;
