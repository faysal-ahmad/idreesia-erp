import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import dayjs from 'dayjs';
import { Button, Image, Pagination, Popconfirm, Space, Table, Tag, Tooltip } from 'antd';
import {
  EditOutlined,
  PlusCircleOutlined,
  PrinterOutlined,
  RollbackOutlined,
  StopOutlined,
} from '@ant-design/icons';

import { message } from '/imports/ui/antd-feedback';
import { Formats } from 'meteor/idreesia-common/constants';
import {
  VehicleTypeNames,
  VisitorCardStatus,
  VisitorCardTypes,
  type VehicleTypeValue,
  type VisitorCardTypeValue,
} from 'meteor/idreesia-common/constants/security';
import { useUserNameMap } from '/imports/ui/modules/security/common/hooks';

import {
  CANCEL_BAGGAGE_CARD,
  CANCEL_PARKING_CARD,
  PAGED_VISITOR_CARDS_BY_VISITOR_ID,
} from '/imports/ui/modules/security/visitor-registeration/gql';
import useCanIssueBaggageCard from '/imports/ui/modules/security/visitor-registeration/use-can-issue-baggage-card';
import useCanIssueParkingCard from '/imports/ui/modules/security/visitor-registeration/use-can-issue-parking-card';
import {
  PrintCardModal,
  toPrintedCardVisitor,
  type PrintedCardData,
  type PrintedCardVisitor,
} from '/imports/ui/modules/security/visitor-cards';
import EditCardModal, { canCompleteCard, type EditableCard } from './edit-card-modal';
import IssueCardModal from './issue-card-modal';
import ReturnCardModal from './return-card-modal';

// Date and time go on separate lines, to keep the Issued and Status columns narrow.
const TIME_FORMAT = 'hh:mm a';

// Everything on the page that shows a visitor's cards.
const refetchQueries = [
  'pagedVisitorCardsByVisitorId',
  'issuedVisitorCardsByVisitorId',
  'visitorCardById',
];

interface Props {
  visitorId: string;
  visitorName?: string | null;
  cardType: VisitorCardTypeValue;
}

// One kind of card for one visitor: every one they've been issued, outstanding ones first,
// with issuing, printing, completing, returning and cancelling for those allowed to.
const VisitorCardsTab = ({ visitorId, visitorName, cardType }: Props) => {
  const isBaggage = cardType === VisitorCardTypes.BAGGAGE;
  const kind = isBaggage ? 'Baggage' : 'Parking';
  const [issuing, setIssuing] = useState(false);
  // The card being returned, in its dialog.
  const [returningId, setReturningId] = useState<string | null>(null);
  // The card being given what it was issued without, in its dialog.
  const [editing, setEditing] = useState<EditableCard | null>(null);
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [printing, setPrinting] = useState<{
    card: PrintedCardData;
    visitor: PrintedCardVisitor;
  } | null>(null);
  const canIssueBaggageCard = useCanIssueBaggageCard();
  const canIssueParkingCard = useCanIssueParkingCard();
  // The same permission issues, prints, completes, returns and cancels a type of card.
  const canManage = isBaggage ? canIssueBaggageCard : canIssueParkingCard;

  const { data, loading } = useQuery(PAGED_VISITOR_CARDS_BY_VISITOR_ID, {
    variables: { visitorId, cardType, pageIndex, pageSize },
  });
  const [cancelCard, { loading: cancelling }] = useMutation(
    isBaggage ? CANCEL_BAGGAGE_CARD : CANCEL_PARKING_CARD,
    { refetchQueries }
  );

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

  const handleCancel = (card: VisitorCard) => {
    cancelCard({ variables: { _id: card._id ?? '' } })
      .then(() => message.success(`${kind} card cancelled`, 2))
      .catch((error: Error) => message.error(error.message, 5));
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
    ...(canManage
      ? [
          {
            key: 'action',
            width: 150,
            render: (_: unknown, card: VisitorCard) =>
              card.status === VisitorCardStatus.ISSUED ? (
                <Space size={4}>
                  {/* Only while it lacks something it can still be given. */}
                  {canCompleteCard(cardType, card) ? (
                    <Tooltip title="Edit">
                      <Button
                        size="small"
                        icon={<EditOutlined />}
                        aria-label="Edit"
                        onClick={() => setEditing(card)}
                      />
                    </Tooltip>
                  ) : null}
                  <Tooltip title="Print Card">
                    <Button
                      size="small"
                      icon={<PrinterOutlined />}
                      aria-label="Print Card"
                      onClick={() =>
                        setPrinting({ card, visitor: toPrintedCardVisitor(card.refVisitor) })
                      }
                    />
                  </Tooltip>
                  <Tooltip title="Return">
                    <Button
                      size="small"
                      icon={<RollbackOutlined />}
                      aria-label="Return"
                      onClick={() => setReturningId(card._id ?? null)}
                    />
                  </Tooltip>
                  <Popconfirm
                    title={`Cancel this ${kind.toLowerCase()} card?`}
                    description="Use this for a card issued by mistake."
                    okText="Yes"
                    cancelText="No"
                    onConfirm={() => handleCancel(card)}
                  >
                    <Tooltip title="Cancel">
                      <Button
                        size="small"
                        danger
                        icon={<StopOutlined />}
                        aria-label="Cancel"
                        loading={cancelling}
                      />
                    </Tooltip>
                  </Popconfirm>
                </Space>
              ) : null,
          },
        ]
      : []),
  ];

  return (
    <div className="visitor-cards-tab">
      {canManage ? (
        <div className="visitor-cards-tab-toolbar">
          <Button type="primary" icon={<PlusCircleOutlined />} onClick={() => setIssuing(true)}>
            Issue {kind} Card
          </Button>
        </div>
      ) : null}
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
      {issuing ? (
        <IssueCardModal
          cardType={cardType}
          visitorId={visitorId}
          visitorName={visitorName}
          onClose={() => setIssuing(false)}
          // Straight on to printing it, as a new night stay's card is shown; the new card heads
          // the first page.
          onIssued={(card, visitor) => {
            setIssuing(false);
            setPageIndex(0);
            setPrinting({ card, visitor });
          }}
        />
      ) : null}
      {editing ? (
        <EditCardModal cardType={cardType} card={editing} onClose={() => setEditing(null)} />
      ) : null}
      {returningId ? (
        <ReturnCardModal
          cardType={cardType}
          cardId={returningId}
          visitorName={visitorName}
          onClose={() => setReturningId(null)}
        />
      ) : null}
      {printing ? (
        <PrintCardModal
          card={printing.card}
          visitor={printing.visitor}
          onClose={() => setPrinting(null)}
        />
      ) : null}
    </div>
  );
};

export default VisitorCardsTab;
