import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  MehfilCoordinationPermissionAssignmentsQuery,
  MehfilCoordinationPermissionAssignmentsQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

const PERMISSION_ASSIGNMENTS: TypedDocumentNode<MehfilCoordinationPermissionAssignmentsQuery, MehfilCoordinationPermissionAssignmentsQueryVariables> = gql`
  query mehfilCoordinationPermissionAssignments {
    mehfilCoordinationPermissionAssignments {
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
