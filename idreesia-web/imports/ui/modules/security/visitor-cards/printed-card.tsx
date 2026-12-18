import React, { type CSSProperties } from 'react';
import dayjs from 'dayjs';
import { Card } from 'antd';

import {
  VehicleTypeNames,
  VisitorCardTypes,
  type VehicleTypeValue,
} from 'meteor/idreesia-common/constants/security';

import CardQrCode from './card-qr-code';

const HeadStyle: CSSProperties = {
  color: 'black',
  fontSize: '24px',
  fontWeight: 'bold',
  textAlign: 'center',
};

// The booth's name, under the card's title.
const BoothNameStyle: CSSProperties = {
  fontSize: '14px',
  fontWeight: 'normal',
};

const BodyStyle: CSSProperties = {
  paddingTop: '0px',
};

const FooterStyle: CSSProperties = {
  color: 'black',
  fontSize: '12px',
  textAlign: 'center',
  paddingTop: '4px',
};

export interface PrintedCardVisitor {
  name?: string | null;
  parentName?: string | null;
  referenceName?: string | null;
  city?: string | null;
  cnicNumber?: string | null;
  contactNumber1?: string | null;
  criminalRecord?: string | null;
}

export interface PrintedCardData {
  _id?: string | null;
  cardType?: string | null;
  boothName?: string | null;
  cardNumber?: string | null;
  baggageDetails?: string | null;
  bagLocation?: string | null;
  vehicleType?: string | null;
  registrationNumber?: string | null;
  issuedAt?: string | null;
}

interface Props {
  visitor: PrintedCardVisitor;
  card: PrintedCardData;
}

// A baggage or parking card, laid out like the Night Stay Card. Its QR code is the card's _id,
// which the booth's Search Card finds it by.
const PrintedCard = ({ visitor, card }: Props) => {
  const isBaggage = card.cardType === VisitorCardTypes.BAGGAGE;
  const name = isBaggage ? 'Baggage Card' : 'Parking Card';
  const title = visitor.criminalRecord ? `${name} - (D)` : name;
  const issuedAt = card.issuedAt ? dayjs(Number(card.issuedAt)) : null;
  const vehicle = [VehicleTypeNames[card.vehicleType as VehicleTypeValue], card.registrationNumber]
    .filter(Boolean)
    .join(' · ');

  return (
    <Card
      size="small"
      title={
        // Parking cards name the booth they were issued at.
        !isBaggage && card.boothName ? (
          <>
            <div>{title}</div>
            <div style={BoothNameStyle}>{card.boothName}</div>
          </>
        ) : (
          title
        )
      }
      styles={{ header: HeadStyle, body: BodyStyle }}
    >
      <h2 className="stay_card_section">Personal Information</h2>
      <div className="stay_card_item">
        <b>Name:</b> {visitor.name}
      </div>
      <div className="stay_card_item">
        <b>S/O:</b> {visitor.parentName}
      </div>
      <div className="stay_card_item">
        <b>R/O:</b> {visitor.referenceName}
      </div>
      <div className="stay_card_item">
        <b>City:</b> {visitor.city}
      </div>
      <div className="stay_card_item">
        <b>CNIC:</b> {visitor.cnicNumber}
      </div>
      <div className="stay_card_item">
        <b>Phone:</b> {visitor.contactNumber1}
      </div>
      <h2 className="stay_card_section">{isBaggage ? 'Baggage Details' : 'Vehicle Details'}</h2>
      {isBaggage && card.baggageDetails ? (
        <div className="stay_card_item">
          <b>Baggage:</b> {card.baggageDetails}
        </div>
      ) : null}
      {isBaggage && card.bagLocation ? (
        <div className="stay_card_item">
          <b>Location:</b> {card.bagLocation}
        </div>
      ) : null}
      {isBaggage ? null : (
        <div className="stay_card_item">
          <b>Vehicle:</b> {vehicle}
        </div>
      )}
      {issuedAt ? (
        <div className="stay_card_item">
          <b>Issued:</b>&nbsp;{issuedAt.format('DD MMM, YYYY hh:mm A')}
        </div>
      ) : null}
      <div className="stay_card_item">
        <CardQrCode value={card._id ?? ''} cardNumber={card.cardNumber} />
      </div>
      <div style={FooterStyle}>
        381 A-Block, Shah Rukn-e-Alam Colony, Multan
        <br />
        Ph: 061-111-111-381
      </div>
    </Card>
  );
};

export default PrintedCard;

interface RefVisitor {
  sharedData?: {
    name?: string | null;
    parentName?: string | null;
    referenceName?: string | null;
    cnicNumber?: string | null;
    contactNumber1?: string | null;
  } | null;
  visitorData?: {
    city?: string | null;
    criminalRecord?: string | null;
  } | null;
}

/** The printed card's visitor, from a card's refVisitor. */
export const toPrintedCardVisitor = (refVisitor?: RefVisitor | null): PrintedCardVisitor => ({
  name: refVisitor?.sharedData?.name,
  parentName: refVisitor?.sharedData?.parentName,
  referenceName: refVisitor?.sharedData?.referenceName,
  cnicNumber: refVisitor?.sharedData?.cnicNumber,
  contactNumber1: refVisitor?.sharedData?.contactNumber1,
  city: refVisitor?.visitorData?.city,
  criminalRecord: refVisitor?.visitorData?.criminalRecord,
});
