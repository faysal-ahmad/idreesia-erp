import React from 'react';
import { useQuery } from '@apollo/client/react';

import ResultGrid from './result-grid';
import { PAGED_SECURITY_VISITORS } from '/imports/ui/modules/security/visitor-registeration/gql';

// A phone number can be shared (e.g. a family phone), so this can match more than one visitor.
const MATCH_LIMIT = '10';

interface Props {
  phoneNumber: string;
}

const PhoneSearchResult = ({ phoneNumber }: Props) => {
  const { data, loading } = useQuery(PAGED_SECURITY_VISITORS, {
    variables: { filter: { phoneNumber, pageIndex: '0', pageSize: MATCH_LIMIT } },
    fetchPolicy: 'network-only',
  });

  const people = (data?.pagedSecurityVisitors?.data ?? []).flatMap(person =>
    person ? [person] : []
  );

  return (
    <ResultGrid
      loading={loading}
      people={people}
      emptyMessage="No records found against this phone number."
    />
  );
};

export default PhoneSearchResult;
