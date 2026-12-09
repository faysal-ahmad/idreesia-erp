import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  MobileCurrentUserQuery,
  MobileCurrentUserQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const MOBILE_CURRENT_USER: TypedDocumentNode<
  MobileCurrentUserQuery,
  MobileCurrentUserQueryVariables
> = gql`
  query mobileCurrentUser {
    currentUser {
      _id
      username
      displayName
      email
      twoFactorEnabled
      permissions
      # Opens My Employment Info.
      isCurrentEmployee
      karkun {
        _id
        sharedData {
          name
          imageUrl
        }
      }
    }
    # The stores this user can work in, with the store permissions held on
    # each (store permissions are per store, so they aren't in permissions).
    allAccessiblePhysicalStores {
      _id
      name
      permissions
    }
  }
`;
