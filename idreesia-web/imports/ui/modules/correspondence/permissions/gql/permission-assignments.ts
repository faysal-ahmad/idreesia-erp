import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CorrespondencePermissionAssignmentsQuery,
  CorrespondencePermissionAssignmentsQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

const PERMISSION_ASSIGNMENTS: TypedDocumentNode<CorrespondencePermissionAssignmentsQuery, CorrespondencePermissionAssignmentsQueryVariables> = gql`
  query correspondencePermissionAssignments {
    correspondencePermissionAssignments {
      featureKey
      featureName
      permissions {
        key
        name
        description
        users {
          userId
          personId
          username
          displayName
        }
        groups {
          groupId
          name
        }
        committees {
          committeeId
          name
          locationName
        }
      }
    }
  }
`;

export default PERMISSION_ASSIGNMENTS;
