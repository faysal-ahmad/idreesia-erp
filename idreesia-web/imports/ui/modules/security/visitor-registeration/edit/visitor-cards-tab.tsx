import React, { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import dayjs from 'dayjs';
import { Image, Pagination, Table, Tag } from 'antd';

import { Formats } from 'meteor/idreesia-common/constants';
import {
  VehicleTypeNames,
  VisitorCardStatus,
  VisitorCardTypes,
  type VehicleTypeValue,
  type VisitorCardTypeValue,
} from 'meteor/idreesia-common/constants/security';
import { useUserNameMap } from '/imports/ui/modules/security/common/hooks';

import { PAGED_VISITOR_CARDS_BY_VISITOR_ID } from '/imports/ui/modules/security/visitor-registeration/gql';

// Date and time go on separate lines, to keep the Issued and Status columns narrow.
const TIME_FORMAT = 'hh:mm a';

interface Props {
  visitorId: string;
  cardType: VisitorCardTypeValue;
}

// One kind of card for one visitor: every one they've been issued, outstanding ones first,
// read only. Cards are issued, printed, returned and cancelled only from the security booth pages.
const VisitorCardsTab = ({ visitorId, cardType }: Props) => {
  const isBaggage = cardType === VisitorCardTypes.BAGGAGE;
  const kind = isBaggage ? 'Baggage' : 'Parking';
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const { data, loading } = useQuery(PAGED_VISITOR_CARDS_BY_VISITOR_ID, {
    variables: { visitorId, cardType, pageIndex, pageSize },
  });

  // Outstanding cards first, then newest first - ordered by the server.
  const cards = (data?.pagedVisitorCardsByVisitorId?.data ?? []).flatMap(card =>
    card ? [card] : []
  );
  const totalResults = data?.pagedVisitorCardsByVisitorId?.totalResults ?? 0;
  type VisitorCard = (typeof cards)[number];
  const userNames = useUserNameMap(
    cards.flatMap(card => [card.issuedBy, card.returnedBy, card.cancelledBy])
  );

  const when = (date?: string | null, userId?: string | null) => {
    if (!date) return null;
    const by = userId ? userNames[userId] : null;
    return (
      <>
        <div>{dayjs(Number(date)).format(Formats.DATE_FORMAT)}</div>
        <div>{dayjs(Number(date)).format(TIME_FORMAT)}</div>
        {by ? <div className="visitor-cards-tab-by">by {by}</div> : null}
      </>
    );
  };

  const columns = [
    // Where the bags were put away; only baggage cards have one.
    ...(isBaggage
      ? [
          {
            title: 'Location',
            key: 'bagLocation',
            width: 160,
            render: (_: unknown, card: VisitorCard) => card.bagLocation,
          },
        ]
      : []),
    {
      title: isBaggage ? 'Baggage Details' : 'Vehicle',
      key: 'details',
      render: (_: unknown, card: VisitorCard) => (
        <div className="visitor-cards-tab-details">
          {card.imageUrl ? (
            <Image
              className="visitor-cards-tab-photo"
              src={card.imageUrl}
              width={48}
              height={48}
              alt={isBaggage ? 'Baggage' : 'Vehicle'}
            />
          ) : null}
          <span>
            {isBaggage
              ? card.baggageDetails
              : [VehicleTypeNames[card.vehicleType as VehicleTypeValue], card.registrationNumber]
                  .filter(Boolean)
                  .join(' · ')}
          </span>
        </div>
      ),
    },
    {
      title: 'Issued',
      key: 'issued',
      width: 130,
      render: (_: unknown, card: VisitorCard) => when(card.issuedAt, card.issuedBy),
    },
    {
      title: 'Status',
      key: 'status',
      width: 150,
      render: (_: unknown, card: VisitorCard) => {
        if (card.status === VisitorCardStatus.RETURNED) {
          return (
            <>
              <Tag color="green">Returned</Tag>
              {when(card.returnedAt, card.returnedBy)}
            </>
          );
        }
        if (card.status === VisitorCardStatus.CANCELLED) {
          return (
            <>
              <Tag>Cancelled</Tag>
              {when(card.cancelledAt, card.cancelledBy)}
            </>
          );
        }
        return <Tag color="gold">Outstanding</Tag>;
      },
    },
    {
      title: 'Collected by',
      key: 'collectedBy',
      width: 170,
      render: (_: unknown, card: VisitorCard) => {
        if (card.status !== VisitorCardStatus.RETURNED) return null;
        const collectedBySomeoneElse =
          card.returnedToName || card.returnedToCnicNumber || card.returnedToImageUrl;
        // Nothing recorded about who collected it: the visitor did.
        if (!collectedBySomeoneElse) return 'Self';
        return (
          <>
            {card.returnedToImageUrl ? (
              <Image
                className="visitor-cards-tab-photo"
                src={card.returnedToImageUrl}
                width={40}
                height={40}
                alt="Collected by"
              />
            ) : null}
            {card.returnedToName ? <div>{card.returnedToName}</div> : null}
            {card.returnedToCnicNumber ? (
              <div className="visitor-cards-tab-by">{card.returnedToCnicNumber}</div>
            ) : null}
          </>
        );
      },
    },
  ];

  return (
    <div className="visitor-cards-tab">
      <Table
        size="small"
        bordered
        // Fixed widths for every column but the details, which take the rest.
        tableLayout="fixed"
        rowKey="_id"
        loading={loading}
        columns={columns}
        dataSource={cards}
        pagination={false}
        locale={{ emptyText: `No ${kind.toLowerCase()} cards issued yet.` }}
        footer={() => (
          <Pagination
            current={pageIndex + 1}
            pageSize={pageSize}
            showSizeChanger
            showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
            onChange={(page, size) => {
              setPageIndex(page - 1);
              setPageSize(size);
            }}
            total={totalResults}
          />
        )}
      />
    </div>
  );
};

export default VisitorCardsTab;
