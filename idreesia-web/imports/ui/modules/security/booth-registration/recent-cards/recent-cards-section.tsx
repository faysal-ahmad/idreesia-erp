import React, { useContext, useState, type ReactNode } from 'react';
import { useQuery } from '@apollo/client/react';
import dayjs from 'dayjs';
import { Alert, Avatar, Button, Collapse, Image, Modal, Table, Tag, Tooltip } from 'antd';
import { PrinterOutlined, UserOutlined } from '@ant-design/icons';

import { Formats } from 'meteor/idreesia-common/constants';
import {
  VehicleTypeNames,
  VisitorCardStatus,
  VisitorCardTypes,
  type VehicleTypeValue,
} from 'meteor/idreesia-common/constants/security';
import type {
  RecentVisitorCardsByBoothIdQuery,
  RecentVisitorStaysByBoothIdQuery,
} from 'meteor/idreesia-common/types/client-operations';
import { useUserNameMap } from '/imports/ui/modules/security/common/hooks';
import {
  baggageSummary,
  IssuingBoothContext,
  PrintCardModal,
  toPrintedCardVisitor,
} from '/imports/ui/modules/security/visitor-cards';
import useCanIssueBaggageCard from '/imports/ui/modules/security/visitor-registeration/use-can-issue-baggage-card';
import useCanIssueParkingCard from '/imports/ui/modules/security/visitor-registeration/use-can-issue-parking-card';
import CardContainer from '/imports/ui/modules/security/visitor-stays/card/card-container';
import useCanAddNightStay from '/imports/ui/modules/security/visitor-stays/use-can-add-night-stay';

import StayStatusTag from '../stay-status-tag';
import type { BoothCardKind } from '../search-card';
import { RECENT_VISITOR_CARDS_BY_BOOTH_ID, RECENT_VISITOR_STAYS_BY_BOOTH_ID } from './gql';

type VisitorCard = NonNullable<
  NonNullable<RecentVisitorCardsByBoothIdQuery['recentVisitorCardsByBoothId']>[number]
>;
type VisitorStay = NonNullable<
  NonNullable<RecentVisitorStaysByBoothIdQuery['recentVisitorStaysByBoothId']>[number]
>;
type Visitor = NonNullable<VisitorCard['refVisitor']>;

// What the print dialog shows.
type Printable = { kind: 'card'; card: VisitorCard } | { kind: 'stay'; stay: VisitorStay };

// A card of any kind, as a row of the table.
interface RecentCard {
  _id: string;
  cardNumber?: string | null;
  visitor?: Visitor | null;
  details: ReactNode;
  issuedAt?: string | null;
  issuedBy?: string | null;
  status: ReactNode;
  /** Set while the card can still be printed, as on the visitor's own tabs. */
  printable?: Printable;
}

const DetailsTitles: Record<BoothCardKind, string> = {
  [VisitorCardTypes.BAGGAGE]: 'Baggage Details',
  [VisitorCardTypes.PARKING]: 'Vehicle',
  'night-stay': 'Stay Dates',
};

const CardStatusTag = ({ status }: { status?: string | null }) => {
  if (status === VisitorCardStatus.RETURNED) return <Tag color="green">Returned</Tag>;
  if (status === VisitorCardStatus.CANCELLED) return <Tag>Cancelled</Tag>;
  return <Tag color="gold">Outstanding</Tag>;
};

const cardToRow = (card: VisitorCard): RecentCard => {
  const isBaggage = card.cardType === VisitorCardTypes.BAGGAGE;
  const details = isBaggage
    ? baggageSummary(card)
    : [VehicleTypeNames[card.vehicleType as VehicleTypeValue], card.registrationNumber]
        .filter(Boolean)
        .join(' · ');
  return {
    _id: card._id ?? '',
    cardNumber: card.cardNumber,
    visitor: card.refVisitor,
    details: (
      <div className="recent-cards-details">
        {card.imageUrl ? (
          <Image
            className="recent-cards-photo"
            src={card.imageUrl}
            width={40}
            height={40}
            alt={isBaggage ? 'Baggage' : 'Vehicle'}
          />
        ) : null}
        <span>{details}</span>
      </div>
    ),
    issuedAt: card.issuedAt,
    issuedBy: card.issuedBy,
    status: <CardStatusTag status={card.status} />,
    printable: card.status === VisitorCardStatus.ISSUED ? { kind: 'card', card } : undefined,
  };
};

const stayToRow = (stay: VisitorStay): RecentCard => {
  const fromDate = dayjs(Number(stay.fromDate)).format(Formats.DATE_FORMAT);
  const toDate = dayjs(Number(stay.toDate)).format(Formats.DATE_FORMAT);
  return {
    _id: stay._id ?? '',
    cardNumber: stay.cardNumber,
    visitor: stay.refVisitor,
    details: fromDate === toDate ? fromDate : `${fromDate} - ${toDate}`,
    issuedAt: stay.createdAt,
    issuedBy: stay.createdBy,
    status: <StayStatusTag stay={stay} />,
    printable: stay.cancelledDate ? undefined : { kind: 'stay', stay },
  };
};

interface Props {
  /** The kind of card this booth issues. */
  kind: BoothCardKind;
  /** Opens the visitor a card was issued to, as a search result does. */
  onVisitorClicked(visitor: Visitor): void;
}

// The section at the bottom of a booth's page: the last 10 cards issued there, newest first.
// Issuing a card refetches it; returning or cancelling one updates its row through the cache.
const RecentCardsSection = ({ kind, onVisitorClicked }: Props) => {
  const boothId = useContext(IssuingBoothContext) ?? '';
  const isNightStay = kind === 'night-stay';
  const [printing, setPrinting] = useState<Printable | null>(null);
  // The permission that issues a kind of card also prints it.
  const canPrint = {
    [VisitorCardTypes.BAGGAGE]: useCanIssueBaggageCard(),
    [VisitorCardTypes.PARKING]: useCanIssueParkingCard(),
    'night-stay': useCanAddNightStay(),
  }[kind];
  const cardsQuery = useQuery(RECENT_VISITOR_CARDS_BY_BOOTH_ID, {
    variables: { boothId },
    skip: !boothId || isNightStay,
    fetchPolicy: 'cache-and-network',
  });
  const staysQuery = useQuery(RECENT_VISITOR_STAYS_BY_BOOTH_ID, {
    variables: { boothId },
    skip: !boothId || !isNightStay,
    fetchPolicy: 'cache-and-network',
  });
  const { loading, error } = isNightStay ? staysQuery : cardsQuery;

  const rows = isNightStay
    ? (staysQuery.data?.recentVisitorStaysByBoothId ?? []).flatMap(stay =>
        stay ? [stayToRow(stay)] : []
      )
    : (cardsQuery.data?.recentVisitorCardsByBoothId ?? []).flatMap(card =>
        card ? [cardToRow(card)] : []
      );
  const userNames = useUserNameMap(rows.map(row => row.issuedBy));

  const columns = [
    {
      title: 'Visitor',
      key: 'visitor',
      width: 220,
      render: (_: unknown, { visitor }: RecentCard) =>
        visitor ? (
          // The photo and CNIC open the visitor too, like a whole search result does.
          <button
            type="button"
            className="recent-cards-visitor"
            onClick={() => onVisitorClicked(visitor)}
          >
            <Avatar
              shape="square"
              size="large"
              src={visitor.sharedData?.imageUrl || undefined}
              icon={<UserOutlined />}
            />
            <span className="recent-cards-visitor-text">
              <span>{visitor.sharedData?.name}</span>
              <span>{visitor.sharedData?.cnicNumber || visitor.sharedData?.contactNumber1}</span>
            </span>
          </button>
        ) : (
          '—'
        ),
    },
    { title: 'Card No.', key: 'cardNumber', dataIndex: 'cardNumber', width: 130 },
    { title: DetailsTitles[kind], key: 'details', dataIndex: 'details' },
    {
      title: 'Issued',
      key: 'issued',
      width: 175,
      render: (_: unknown, { issuedAt, issuedBy }: RecentCard) => {
        if (!issuedAt) return '—';
        const by = issuedBy ? userNames[issuedBy] : null;
        return (
          <>
            <div>{dayjs(Number(issuedAt)).format(Formats.DATE_TIME_FORMAT)}</div>
            {by ? <div className="recent-cards-by">by {by}</div> : null}
          </>
        );
      },
    },
    { title: 'Status', key: 'status', dataIndex: 'status', width: 110 },
    ...(canPrint
      ? [
          {
            key: 'action',
            width: 50,
            render: (_: unknown, { printable }: RecentCard) =>
              printable ? (
                <Tooltip title="Print Card">
                  <Button
                    size="small"
                    icon={<PrinterOutlined />}
                    aria-label="Print Card"
                    onClick={() => setPrinting(printable)}
                  />
                </Tooltip>
              ) : null,
          },
        ]
      : []),
  ];

  return (
    <>
      <Collapse
        className="visitor-form-sections"
        defaultActiveKey={['recent']}
        items={[
          {
            key: 'recent',
            label: 'Recent Issued Cards',
            // The table fills the section, edge to edge.
            styles: error ? undefined : { body: { padding: 0 } },
            children: error ? (
              <Alert type="error" showIcon message={error.message} />
            ) : (
              <Table
                className="list-table recent-cards-table"
                size="small"
                bordered
                tableLayout="fixed"
                rowKey="_id"
                loading={loading && rows.length === 0}
                columns={columns}
                dataSource={rows}
                pagination={false}
                scroll={{ x: 820 }}
                locale={{ emptyText: 'No cards issued from this booth yet.' }}
              />
            ),
          },
        ]}
      />
      {printing?.kind === 'card' ? (
        <PrintCardModal
          card={printing.card}
          visitor={toPrintedCardVisitor(printing.card.refVisitor)}
          onClose={() => setPrinting(null)}
        />
      ) : null}
      {printing?.kind === 'stay' ? (
        <Modal open closable={false} width={400} footer={null} onCancel={() => setPrinting(null)}>
          <CardContainer
            cardType="stay-card"
            visitor={toPrintedCardVisitor(printing.stay.refVisitor)}
            visitorStay={printing.stay}
            onCloseCard={() => setPrinting(null)}
          />
        </Modal>
      ) : null}
    </>
  );
};

export default RecentCardsSection;
