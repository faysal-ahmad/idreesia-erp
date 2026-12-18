import React from 'react';
import { useQuery } from '@apollo/client/react';
import dayjs from 'dayjs';
import { Tooltip } from 'antd';
import { CarOutlined, ShoppingOutlined } from '@ant-design/icons';

import {
  VehicleTypeNames,
  VisitorCardTypes,
  type VehicleTypeValue,
} from 'meteor/idreesia-common/constants/security';
import { Formats } from 'meteor/idreesia-common/constants';
import { useUserNameMap } from '/imports/ui/modules/security/common/hooks';
import { baggageSummary } from '/imports/ui/modules/security/visitor-cards';

import { ISSUED_VISITOR_CARDS_BY_VISITOR_ID } from '/imports/ui/modules/security/visitor-registeration/gql';

interface Props {
  visitorId?: string | null;
}

// The baggage and parking cards a visitor holds right now. Renders nothing when they hold none.
const IssuedCardList = ({ visitorId }: Props) => {
  const { data } = useQuery(ISSUED_VISITOR_CARDS_BY_VISITOR_ID, {
    variables: { visitorId: visitorId ?? '' },
    skip: !visitorId,
  });
  const cards = (data?.issuedVisitorCardsByVisitorId ?? []).flatMap(card =>
    card ? [card] : []
  );
  const issuerNames = useUserNameMap(cards.map(card => card.issuedBy));

  if (cards.length === 0) return null;

  return (
    <div className="visitor-result-card-cards">
      {cards.map(card => {
        const isBaggage = card.cardType === VisitorCardTypes.BAGGAGE;
        const details = isBaggage
          ? baggageSummary(card)
          : [VehicleTypeNames[card.vehicleType as VehicleTypeValue], card.registrationNumber]
              .filter(Boolean)
              .join(' · ');
        const issuer = card.issuedBy ? issuerNames[card.issuedBy] : null;
        const issued = `Issued ${dayjs(Number(card.issuedAt)).format(
          Formats.DATE_TIME_FORMAT
        )}${issuer ? ` by ${issuer}` : ''}`;
        return (
          <Tooltip
            key={card._id}
            title={
              <>
                {details ? <div>{details}</div> : null}
                <div>{issued}</div>
              </>
            }
          >
            <div className="visitor-result-card-card">
              {isBaggage ? <ShoppingOutlined /> : <CarOutlined />}
              <span className="visitor-result-card-card-kind">
                {isBaggage ? 'Baggage Card' : 'Parking Card'}
              </span>
              {details ? (
                <span className="visitor-result-card-card-details">{details}</span>
              ) : null}
            </div>
          </Tooltip>
        );
      })}
    </div>
  );
};

export default IssuedCardList;
