import React, { useState } from 'react';
import { type RouteComponentProps } from 'react-router';
import { useQuery } from '@apollo/client/react';
import dayjs from 'dayjs';
import { SyncOutlined } from '@ant-design/icons';
import { Button, Pagination, Space, Spin, Table } from 'antd';

import { Formats } from 'meteor/idreesia-common/constants';
import {
  VehicleTypeNames,
  VisitorTokenTypes,
  type VehicleTypeValue,
  type VisitorTokenTypeValue,
} from 'meteor/idreesia-common/constants/security';
import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import { VisitorName } from '/imports/ui/modules/security/common/controls';
import { useUserNameMap } from '/imports/ui/modules/security/common/hooks';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import { SecuritySubModulePaths as paths } from '/imports/ui/modules/security';
import { OUTSTANDING_VISITOR_TOKENS } from './gql';

const TIME_FORMAT = 'hh:mm a';

// How long a token has been out, e.g. "3 days 4 hrs" or "25 min".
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
  tokenType: VisitorTokenTypeValue;
}

// Every outstanding token of one type, the one issued longest ago at the top.
const TokenReport = ({ history, tokenType }: Props) => {
  const isBag = tokenType === VisitorTokenTypes.BAG;
  useBreadcrumbs(['Security', isBag ? 'Baggage Report' : 'Parking Report']);
  const { containerRef, scrollY } = useListScrollY();
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(20);

  const { data, loading, refetch } = useQuery(OUTSTANDING_VISITOR_TOKENS, {
    variables: { tokenType },
    fetchPolicy: 'network-only',
  });
  const tokens = (data?.outstandingVisitorTokens ?? []).flatMap(token =>
    token ? [token] : []
  );
  type Token = (typeof tokens)[number];
  const userNames = useUserNameMap(tokens.map(token => token.issuedBy));
  const now = dayjs();

  // Opens the visitor on the tab for this kind of token.
  const openVisitor = (visitorId: string) => {
    history.push(
      `${paths.visitorRegistrationEditFormPath(visitorId)}?default-active-tab=${
        isBag ? 'bag' : 'parking'
      }`
    );
  };

  const columns = [
    {
      title: 'Token No.',
      key: 'tokenNumber',
      width: 110,
      render: (_: unknown, token: Token) => (
        <span className="token-report-number">{token.tokenNumber}</span>
      ),
    },
    {
      title: 'Visitor',
      key: 'visitor',
      width: 260,
      render: (_: unknown, token: Token) => {
        const sharedData = token.refVisitor?.sharedData;
        if (!token.refVisitor) return '—';
        return (
          <VisitorName
            visitor={{
              _id: token.refVisitor._id ?? '',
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
    isBag
      ? {
          title: 'Baggage Details',
          key: 'details',
          render: (_: unknown, token: Token) => token.baggageDetails || '—',
        }
      : {
          title: 'Vehicle',
          key: 'details',
          render: (_: unknown, token: Token) =>
            [
              VehicleTypeNames[token.vehicleType as VehicleTypeValue],
              token.registrationNumber,
            ]
              .filter(Boolean)
              .join(' · ') || '—',
        },
    {
      title: 'Issued',
      key: 'issuedAt',
      width: 150,
      render: (_: unknown, token: Token) => {
        if (!token.issuedAt) return '—';
        const issuedAt = dayjs(Number(token.issuedAt));
        const by = token.issuedBy ? userNames[token.issuedBy] : null;
        return (
          <>
            <div>{issuedAt.format(Formats.DATE_FORMAT)}</div>
            <div>{issuedAt.format(TIME_FORMAT)}</div>
            {by ? <div className="token-report-meta">by {by}</div> : null}
          </>
        );
      },
    },
    {
      title: 'Outstanding For',
      key: 'heldFor',
      width: 150,
      render: (_: unknown, token: Token) =>
        token.issuedAt ? heldFor(dayjs(Number(token.issuedAt)), now) : '—',
    },
  ];

  if (loading && tokens.length === 0) {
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
  const pageRows = tokens.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize);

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
              `${range[0]}-${range[1]} of ${total} outstanding tokens`
            }
            onChange={handlePageChange}
            onShowSizeChange={handlePageChange}
            total={tokens.length}
          />
        )}
      />
    </div>
  );
};

export const BaggageReport = (props: RouteComponentProps) => (
  <TokenReport {...props} tokenType={VisitorTokenTypes.BAG} />
);

export const ParkingReport = (props: RouteComponentProps) => (
  <TokenReport {...props} tokenType={VisitorTokenTypes.PARKING} />
);
