import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  MehfilCoordinationPagedKarkunsQuery,
  MehfilCoordinationPagedKarkunsQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

const PAGED_KARKUNS: TypedDocumentNode<
  MehfilCoordinationPagedKarkunsQuery,
  MehfilCoordinationPagedKarkunsQueryVariables
> = gql`
  query mehfilCoordinationPagedKarkuns($filter: MehfilCoordinationKarkunFilter) {
    pagedMehfilCoordinationKarkuns(filter: $filter) {
      totalResults
      data {
        _id
        sharedData {
          name
          cnicNumber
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

export default PAGED_KARKUNS;
