import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  MehfilCoordinationUserGroupsQuery,
  MehfilCoordinationUserGroupsQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

const USER_GROUPS: TypedDocumentNode<MehfilCoordinationUserGroupsQuery, MehfilCoordinationUserGroupsQueryVariables> = gql`
  query mehfilCoordinationUserGroups {
    mehfilCoordinationUserGroups {
      _id
      name
      description
      users {
        userId
        personId
        username
        displayName
      }
    }
  }
`;

export default USER_GROUPS;
