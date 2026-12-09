import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  PagedMehfilCoordinationKarkunCandidatePeopleQuery,
  PagedMehfilCoordinationKarkunCandidatePeopleQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

import {
  PICKER_PERSON_FIELDS,
  type PersonSearchSource,
} from '/imports/ui/modules/helpers/controls/person-picker';

const PAGED_KARKUN_CANDIDATE_PEOPLE: TypedDocumentNode<
  PagedMehfilCoordinationKarkunCandidatePeopleQuery,
  PagedMehfilCoordinationKarkunCandidatePeopleQueryVariables
> = gql`
  query pagedMehfilCoordinationKarkunCandidatePeople(
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedMehfilCoordinationKarkunCandidatePeople(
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

/** People who are not karkuns yet. */
export const karkunCandidateSource: PersonSearchSource<PagedMehfilCoordinationKarkunCandidatePeopleQuery> = {
  query: PAGED_KARKUN_CANDIDATE_PEOPLE,
  select: data => data.pagedMehfilCoordinationKarkunCandidatePeople,
  description:
    'Showing people from any city who are not karkuns yet (visitors and employees).',
};

export default PAGED_KARKUN_CANDIDATE_PEOPLE;
