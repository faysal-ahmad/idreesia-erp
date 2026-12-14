import React from 'react';
import { useQuery } from '@apollo/client/react';
import dayjs from 'dayjs';
import { Tooltip } from 'antd';
import { CarOutlined, ShoppingOutlined } from '@ant-design/icons';

import {
  VehicleTypeNames,
  VisitorTokenTypes,
  type VehicleTypeValue,
} from 'meteor/idreesia-common/constants/security';
import { Formats } from 'meteor/idreesia-common/constants';
import { useUserNameMap } from '/imports/ui/modules/security/common/hooks';

import { ISSUED_VISITOR_TOKENS_BY_VISITOR_ID } from '/imports/ui/modules/security/visitor-registeration/gql';

interface Props {
  visitorId?: string | null;
}

// The bag and parking tokens a visitor holds right now. Renders nothing when they hold none.
const IssuedTokenList = ({ visitorId }: Props) => {
  const { data } = useQuery(ISSUED_VISITOR_TOKENS_BY_VISITOR_ID, {
    variables: { visitorId: visitorId ?? '' },
    skip: !visitorId,
  });
  const tokens = (data?.issuedVisitorTokensByVisitorId ?? []).flatMap(token =>
    token ? [token] : []
  );
  const issuerNames = useUserNameMap(tokens.map(token => token.issuedBy));

  if (tokens.length === 0) return null;

  return (
    <div className="visitor-result-card-tokens">
      {tokens.map(token => {
        const isBag = token.tokenType === VisitorTokenTypes.BAG;
        const details = isBag
          ? token.baggageDetails
          : [VehicleTypeNames[token.vehicleType as VehicleTypeValue], token.registrationNumber]
              .filter(Boolean)
              .join(' · ');
        const issuer = token.issuedBy ? issuerNames[token.issuedBy] : null;
        const issued = `Issued ${dayjs(Number(token.issuedAt)).format(
          Formats.DATE_TIME_FORMAT
        )}${issuer ? ` by ${issuer}` : ''}`;
        return (
          <Tooltip
            key={token._id}
            title={
              <>
                {details ? <div>{details}</div> : null}
                <div>{issued}</div>
              </>
            }
          >
            <div className="visitor-result-card-token">
              {isBag ? <ShoppingOutlined /> : <CarOutlined />}
              <span className="visitor-result-card-token-number">{token.tokenNumber}</span>
              {details ? (
                <span className="visitor-result-card-token-details">{details}</span>
              ) : null}
            </div>
          </Tooltip>
        );
      })}
    </div>
  );
};

export default IssuedTokenList;
