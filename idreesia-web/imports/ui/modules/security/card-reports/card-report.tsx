import React, { useState } from 'react';
import { type RouteComponentProps } from 'react-router';
import { useQuery } from '@apollo/client/react';
import dayjs from 'dayjs';
import { SyncOutlined } from '@ant-design/icons';
import { Button, Image, Pagination, Space, Spin, Table } from 'antd';

import { Formats } from 'meteor/idreesia-common/constants';
import {
  VehicleTypeNames,
  VisitorCardTypes,
  type VehicleTypeValue,
  type VisitorCardTypeValue,
} from 'meteor/idreesia-common/constants/security';
import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import type {
  OutstandingBaggageCardsQuery,
  OutstandingParkingCardsQuery,
} from 'meteor/idreesia-common/types/client-operations';
import { VisitorName } from '/imports/ui/modules/security/common/controls';
import { useUserNameMap } from '/imports/ui/modules/security/common/hooks';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import { SecuritySubModulePaths as paths } from '/imports/ui/modules/security';
import { OUTSTANDING_BAGGAGE_CARDS, OUTSTANDING_PARKING_CARDS } from './gql';

const TIME_FORMAT = 'hh:mm a';

// How long a card has been out, e.g. "3 days 4 hrs" or "25 min".
const heldFor = (issuedAt: dayjs.Dayjs, now: dayjs.Dayjs) => {
  const minutes = Math.max(now.diff(issuedAt, 'minute'), 0);
  const days = Math.floor(minutes / (24 * 60));
  const hours = Math.floor((minutes % (24 * 60)) / 60);
  if (days > 0) {
    return `${days} ${days === 1 ? 'day' : 'days'}${hours ? ` ${hours} hrs` : ''}`;
  }
  if (hours > 0) return `${hours} ${hours === 1 ? 'hr' : 'hrs'}`;
  return `${minutes} min`;
};

interface Props extends RouteComponentProps {
  cardType: VisitorCardTypeValue;
  outstandingCards:
    | OutstandingBaggageCardsQuery['outstandingBaggageCards']
    | OutstandingParkingCardsQuery['outstandingParkingCards']
    | undefined;
  loading: boolean;
  refetch(): void;
}

// Every outstanding card of one type, the one issued longest ago at the top.
const CardReport = ({ history, cardType, outstandingCards, loading, refetch }: Props) => {
  const isBaggage = cardType === VisitorCardTypes.BAGGAGE;
  useBreadcrumbs(['Security', isBaggage ? 'Baggage Report' : 'Parking Report']);
  const { containerRef, scrollY } = useListScrollY();
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(20);

  const cards = (outstandingCards ?? []).flatMap(card => (card ? [card] : []));
  type Card = (typeof cards)[number];
  const userNames = useUserNameMap(cards.map(card => card.issuedBy));
  const now = dayjs();

  // Opens the visitor on the tab for this kind of card.
  const openVisitor = (visitorId: string) => {
    history.push(
      `${paths.visitorsEditFormPath(visitorId)}?default-active-tab=${
        isBaggage ? 'baggage' : 'parking'
      }`
    );
  };

  const columns = [
    {
      title: 'Visitor',
      key: 'visitor',
      width: 260,
      render: (_: unknown, card: Card) => {
        const sharedData = card.refVisitor?.sharedData;
        if (!card.refVisitor) return '—';
        return (
          <VisitorName
            visitor={{
              _id: card.refVisitor._id ?? '',
              name: sharedData?.name ?? '',
              imageUrl: sharedData?.imageUrl ?? undefined,
            }}
            additionalInfo={
              sharedData?.cnicNumber || sharedData?.contactNumber1 || undefined
            }
            onVisitorNameClicked={visitor => openVisitor(visitor._id)}
          />
        );
      },
    },
    // Where the bags were put away; only baggage cards have one.
    ...(isBaggage
      ? [
          {
            title: 'Location',
            key: 'bagLocation',
            width: 160,
            render: (_: unknown, card: Card) => card.bagLocation || '—',
          },
        ]
      : []),
    {
      title: isBaggage ? 'Baggage Details' : 'Vehicle',
      key: 'details',
      render: (_: unknown, card: Card) => (
        <div className="card-report-details">
          {card.imageUrl ? (
            <Image
              className="card-report-photo"
              src={card.imageUrl}
              width={48}
              height={48}
              alt={isBaggage ? 'Baggage' : 'Vehicle'}
            />
          ) : null}
          <span>
            {(isBaggage
              ? card.baggageDetails
              : [
                  VehicleTypeNames[card.vehicleType as VehicleTypeValue],
                  card.registrationNumber,
                ]
                  .filter(Boolean)
                  .join(' · ')) || '—'}
          </span>
        </div>
      ),
    },
    {
      title: 'Issued',
      key: 'issuedAt',
      width: 150,
      render: (_: unknown, card: Card) => {
        if (!card.issuedAt) return '—';
        const issuedAt = dayjs(Number(card.issuedAt));
        const by = card.issuedBy ? userNames[card.issuedBy] : null;
        return (
          <>
            <div>{issuedAt.format(Formats.DATE_FORMAT)}</div>
            <div>{issuedAt.format(TIME_FORMAT)}</div>
            {by ? <div className="card-report-meta">by {by}</div> : null}
          </>
        );
      },
    },
    {
      title: 'Outstanding For',
      key: 'heldFor',
      width: 150,
      render: (_: unknown, card: Card) =>
        card.issuedAt ? heldFor(dayjs(Number(card.issuedAt)), now) : '—',
    },
  ];

  if (loading && cards.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  const handlePageChange = (page: number, size?: number) => {
    setPageIndex(page - 1);
    setPageSize(size ?? pageSize);
  };
  const pageRows = cards.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize);

  return (
    <div className="list-container" ref={containerRef}>
      <Table
        className="list-table"
        rowKey="_id"
        dataSource={pageRows}
        columns={columns}
        bordered
        size="middle"
        tableLayout="fixed"
        loading={loading}
        pagination={false}
        scroll={{ y: scrollY }}
        title={() => (
          <div className="list-table-header">
            <Space size={12} />
            <div className="list-table-header-utilities">
              <Space size={8}>
                <Button
                  icon={<SyncOutlined />}
                  onClick={() => refetch()}
                  title="Reload Data"
                />
              </Space>
            </div>
          </div>
        )}
        footer={() => (
          <Pagination
            current={pageIndex + 1}
            pageSize={pageSize}
            showSizeChanger
            showTotal={(total: number, range: [number, number]) =>
              `${range[0]}-${range[1]} of ${total} outstanding cards`
            }
            onChange={handlePageChange}
            onShowSizeChange={handlePageChange}
            total={cards.length}
          />
        )}
      />
    </div>
  );
};

export const BaggageReport = (props: RouteComponentProps) => {
  const { data, loading, refetch } = useQuery(OUTSTANDING_BAGGAGE_CARDS, {
    fetchPolicy: 'network-only',
  });
  return (
    <CardReport
      {...props}
      cardType={VisitorCardTypes.BAGGAGE}
      outstandingCards={data?.outstandingBaggageCards}
      loading={loading}
      refetch={refetch}
    />
  );
};

export const ParkingReport = (props: RouteComponentProps) => {
  const { data, loading, refetch } = useQuery(OUTSTANDING_PARKING_CARDS, {
    fetchPolicy: 'network-only',
  });
  return (
    <CardReport
      {...props}
      cardType={VisitorCardTypes.PARKING}
      outstandingCards={data?.outstandingParkingCards}
      loading={loading}
      refetch={refetch}
    />
  );
};
