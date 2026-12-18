import React, { type ReactNode } from 'react';
import { Image, Modal, Tag } from 'antd';

import {
  RegisteredVehicleTypes,
  VehicleTypeNames,
  VisitorCardStatus,
  VisitorCardTypes,
  type VehicleTypeValue,
} from 'meteor/idreesia-common/constants/security';
import type { VisitorCardByIdQuery } from 'meteor/idreesia-common/types/client-operations';
import { useUserNameMap } from '/imports/ui/modules/security/common/hooks';
import { PrintedCard, toPrintedCardVisitor } from '/imports/ui/modules/security/visitor-cards';

import SearchCardDetails, { when, type DetailRow } from './search-card-details';
import type { FoundVisitor } from './search-card-section';

type VisitorCard = NonNullable<VisitorCardByIdQuery['visitorCardById']>;

interface Props {
  card: VisitorCard;
  /** The visitor it was issued to, as the booth's result card shows them. */
  renderVisitor(person: FoundVisitor): ReactNode;
  onClose(): void;
}

const statusTag = (status?: string | null) => {
  if (status === VisitorCardStatus.RETURNED) return <Tag color="green">Returned</Tag>;
  if (status === VisitorCardStatus.CANCELLED) return <Tag>Cancelled</Tag>;
  return <Tag color="gold">Outstanding</Tag>;
};

// A baggage or parking card found by its number or QR code: the card as printed, the visitor it was
// issued to, and everything recorded about it.
const SearchVisitorCardModal = ({ card, renderVisitor, onClose }: Props) => {
  const isBaggage = card.cardType === VisitorCardTypes.BAGGAGE;
  const kind = isBaggage ? 'Baggage' : 'Parking';
  const userNames = useUserNameMap([card.issuedBy, card.returnedBy, card.cancelledBy]);
  const userName = (userId?: string | null) => (userId ? userNames[userId] : null);

  const rows: DetailRow[] = [
    { label: 'Status', value: statusTag(card.status) },
    { label: 'Card No.', value: card.cardNumber },
  ];
  if (isBaggage) {
    rows.push({ label: 'Location', value: card.bagLocation });
    rows.push({ label: 'Baggage', value: card.baggageDetails });
  } else {
    rows.push({
      label: 'Vehicle',
      value: VehicleTypeNames[card.vehicleType as VehicleTypeValue],
    });
    // Bicycles have no registration number.
    if (RegisteredVehicleTypes.includes(card.vehicleType ?? '')) {
      rows.push({ label: 'Reg. No.', value: card.registrationNumber });
    }
  }
  rows.push({
    label: isBaggage ? 'Baggage Photo' : 'Vehicle Photo',
    value: card.imageUrl ? (
      <Image
        className="search-card-photo"
        src={card.imageUrl}
        width={180}
        alt={isBaggage ? 'Baggage' : 'Vehicle'}
      />
    ) : (
      'No photo taken'
    ),
  });
  rows.push({ label: 'Issued', value: when(card.issuedAt, userName(card.issuedBy)) });

  if (card.status === VisitorCardStatus.RETURNED) {
    rows.push({ label: 'Returned', value: when(card.returnedAt, userName(card.returnedBy)) });
    const collectedBySomeoneElse =
      card.returnedToName || card.returnedToCnicNumber || card.returnedToImageUrl;
    rows.push({
      label: 'Collected by',
      value: collectedBySomeoneElse ? (
        <>
          {card.returnedToImageUrl ? (
            <Image
              className="search-card-photo"
              src={card.returnedToImageUrl}
              width={180}
              alt="Collected by"
            />
          ) : null}
          {card.returnedToName ? <div>{card.returnedToName}</div> : null}
          {card.returnedToCnicNumber ? (
            <div className="search-card-details-by">{card.returnedToCnicNumber}</div>
          ) : null}
        </>
      ) : (
        'Self'
      ),
    });
  }
  if (card.status === VisitorCardStatus.CANCELLED) {
    rows.push({ label: 'Cancelled', value: when(card.cancelledAt, userName(card.cancelledBy)) });
  }

  return (
    <Modal
      open
      title={`${kind} Card`}
      width={1040}
      centered
      footer={null}
      onCancel={onClose}
      className="search-card-modal"
    >
      <div className="search-card-layout">
        <div className="search-card-printed">
          <PrintedCard visitor={toPrintedCardVisitor(card.refVisitor)} card={card} />
        </div>
        <div className="search-card-visitor">
          {card.refVisitor ? renderVisitor(card.refVisitor) : null}
        </div>
        <SearchCardDetails rows={rows} />
      </div>
    </Modal>
  );
};

export default SearchVisitorCardModal;
