import { useQuery } from '@apollo/client/react';
import { type History, type Location } from 'history';

import { useQueryParams } from 'meteor/idreesia-common/hooks/common';
import type { SecurityCardsQuery } from 'meteor/idreesia-common/types/client-operations';

import type { SecurityCardKind, SecurityCardType } from '../common';
import { SECURITY_CARDS } from '../gql';

// The person shown on one printed card.
export type PrintCard = NonNullable<
  NonNullable<NonNullable<SecurityCardsQuery['securityCards']>['cards']>[number]
> & { _id: string; name: string; barcodeId: string };

/** Loads the cards for the print page's query params. */
const useSecurityCards = (args: {
  kind: SecurityCardKind;
  cardType: SecurityCardType;
  history: History;
  location: Location;
}) => {
  const { queryParams } = useQueryParams({
    history: args.history,
    location: args.location,
    paramNames: ['personIds', 'dutyId', 'dutyShiftId'],
  });
  const personIds = String(queryParams.personIds || '')
    .split(',')
    .filter(Boolean);
  const { data, loading, error } = useQuery(SECURITY_CARDS, {
    variables: {
      kind: args.kind,
      cardType: args.cardType,
      personIds,
      dutyId: String(queryParams.dutyId || '') || undefined,
      dutyShiftId: String(queryParams.dutyShiftId || '') || undefined,
    },
    skip: personIds.length === 0,
    fetchPolicy: 'network-only',
  });

  const cards = (data?.securityCards?.cards ?? []).filter(
    (card): card is PrintCard => !!card?._id && !!card.name && !!card.barcodeId
  );
  return {
    cards,
    meetingDate: data?.securityCards?.meetingDate ?? null,
    loading,
    error,
  };
};

export default useSecurityCards;
