import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  PagedCorrespondencePermissionKarkunsQuery,
  PagedCorrespondencePermissionKarkunsQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

import {
  PICKER_PERSON_FIELDS,
  type PersonSearchSource,
} from '/imports/ui/modules/helpers/controls/person-picker';

const PAGED_PERMISSION_KARKUNS: TypedDocumentNode<
  PagedCorrespondencePermissionKarkunsQuery,
  PagedCorrespondencePermissionKarkunsQueryVariables
> = gql`
  query pagedCorrespondencePermissionKarkuns(
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedCorrespondencePermissionKarkuns(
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

/** The karkuns the Add User drawers of this page can pick from. */
export const permissionKarkunSource: PersonSearchSource<PagedCorrespondencePermissionKarkunsQuery> = {
  query: PAGED_PERMISSION_KARKUNS,
  select: data => data.pagedCorrespondencePermissionKarkuns,
  description:
    'Showing karkuns from Multan who have an active, unlocked user account.',
};

export default PAGED_PERMISSION_KARKUNS;
