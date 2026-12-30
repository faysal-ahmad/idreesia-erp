import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CorrespondenceUserGroupsQuery,
  CorrespondenceUserGroupsQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

const USER_GROUPS: TypedDocumentNode<CorrespondenceUserGroupsQuery, CorrespondenceUserGroupsQueryVariables> = gql`
  query correspondenceUserGroups {
    correspondenceUserGroups {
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
