import React from 'react';
import { useQuery } from '@apollo/client/react';

import {
  VisitorTokenTypes,
  type VisitorTokenTypeValue,
} from 'meteor/idreesia-common/constants/security';

import ResultGrid from './result-grid';
import { SECURITY_VISITOR_BY_TOKEN } from '/imports/ui/modules/security/visitor-registeration/gql';

interface Props {
  tokenType: VisitorTokenTypeValue;
  tokenNumber: string;
}

// A token is out with at most one visitor at a time, so this renders zero or one card.
const TokenSearchResult = ({ tokenType, tokenNumber }: Props) => {
  const { data, loading } = useQuery(SECURITY_VISITOR_BY_TOKEN, {
    variables: { tokenType, tokenNumber },
    fetchPolicy: 'network-only',
  });

  const visitor = data?.securityVisitorByToken?.refVisitor;
  const tokenName = tokenType === VisitorTokenTypes.BAG ? 'bag' : 'parking';

  return (
    <ResultGrid
      loading={loading}
      people={visitor ? [visitor] : []}
      emptyMessage={`No visitor currently holds ${tokenName} token ${tokenNumber.toUpperCase()}.`}
    />
  );
};

export default TokenSearchResult;
