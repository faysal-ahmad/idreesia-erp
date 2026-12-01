import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import {
  IdcardOutlined,
  PrinterOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { Button, Dropdown, Pagination, Space, Spin, Table, Tag } from 'antd';
import dayjs from 'dayjs';

import type { PagedSecurityCardPeopleQuery } from 'meteor/idreesia-common/types/client-operations';
import { message, modal } from '/imports/ui/antd-feedback';
import { PersonName } from '/imports/ui/modules/helpers/controls';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import {
  useCanManageCards,
  type SecurityCardKind,
  type SecurityCardType,
} from '../common';
import { GENERATE_SECURITY_CARDS, PAGED_SECURITY_CARD_PEOPLE } from '../gql';
import ListFilter, { SecurityCardsFilterChips, type PageParams } from './list-filter';

export type SecurityCardPersonRow = NonNullable<
  NonNullable<
    NonNullable<PagedSecurityCardPeopleQuery['pagedSecurityCardPeople']>['data']
  >[number]
> & { _id: string };

interface Props {
  kind: SecurityCardKind;
  pageIndex: number;
  pageSize: number;
  name?: string;
  dutyId?: string;
  dutyShiftId?: string;
  jobId?: string;
  card?: string;
  setPageParams(params: PageParams): void;
  onPrint(cardType: SecurityCardType, rows: SecurityCardPersonRow[]): void;
}

// The karkun or employee card, by kind.
const IDENTITY_CARD_LABELS: Record<SecurityCardKind, string> = {
  karkun: 'Karkun Cards',
  employee: 'Employee Cards',
};

const List = ({
  kind,
  pageIndex,
  pageSize,
  name,
  dutyId,
  dutyShiftId,
  jobId,
  card,
  setPageParams,
  onPrint,
}: Props) => {
  const { containerRef, scrollY } = useListScrollY();
  const [selectedRows, setSelectedRows] = useState<SecurityCardPersonRow[]>([]);
  const canManageCards = useCanManageCards();

  const { data, loading, refetch } = useQuery(PAGED_SECURITY_CARD_PEOPLE, {
    variables: {
      kind,
      filter: {
        name,
        dutyId,
        dutyShiftId,
        jobId,
        card,
        pageIndex: pageIndex.toString(),
        pageSize: pageSize.toString(),
      },
    },
  });
  const [generateSecurityCards] = useMutation(GENERATE_SECURITY_CARDS);

  const handleGenerate = () => {
    if (selectedRows.length === 0) {
      message.warning('Please select the people to generate new cards for.', 5);
      return;
    }
    modal.confirm({
      title: 'Generate New Cards',
      content:
        'This generates new cards for the selected people. The current cards (if any) will stop working.',
      okText: 'Generate',
      onOk: () =>
        generateSecurityCards({
          variables: { kind, personIds: selectedRows.map(row => row._id) },
        })
          .then(() => {
            message.success('New cards generated.', 5);
            setSelectedRows([]);
            return refetch();
          })
          .catch((error: Error) => {
            message.error(error.message, 5);
          }),
    });
  };

  const handlePrintIdentityCards = () => {
    if (selectedRows.length === 0) return;
    const withoutCard = selectedRows.filter(row => !row.cardBarcodeId);
    if (withoutCard.length === 0) {
      onPrint('identity', selectedRows);
      return;
    }
    if (withoutCard.length === selectedRows.length) {
      message.warning('None of the selected people has a card yet.', 5);
      return;
    }
    modal.confirm({
      title: 'Some people have no card',
      content: `These people have no card yet and are left out: ${withoutCard
        .map(row => row.name)
        .join(', ')}.`,
      okText: 'Print the rest',
      onOk: () => onPrint('identity', selectedRows.filter(row => row.cardBarcodeId)),
    });
  };

  const handlePrintMeetingCards = () => {
    if (selectedRows.length === 0) return;
    onPrint('meeting', selectedRows);
  };

  const columns = [
    {
      title: 'Name',
      key: 'name',
      render: (_text: unknown, record: SecurityCardPersonRow) => (
        <PersonName
          person={{
            _id: record._id,
            name: record.name,
            imageUrl: record.imageUrl,
            imageThumbnailUrl: record.imageThumbnailUrl,
          }}
        />
      ),
    },
    kind === 'karkun'
      ? {
          title: 'Duties',
          key: 'duties',
          render: (_text: unknown, record: SecurityCardPersonRow) =>
            (record.dutyNames ?? []).filter(Boolean).join(', '),
        }
      : {
          title: 'Job',
          key: 'job',
          render: (_text: unknown, record: SecurityCardPersonRow) => record.jobName ?? '',
        },
    {
      title: 'Card Generated',
      key: 'card',
      width: 180,
      render: (_text: unknown, record: SecurityCardPersonRow) =>
        record.cardBarcodeId && record.cardBarcodeGeneratedAt ? (
          dayjs(record.cardBarcodeGeneratedAt).format('DD MMM YYYY, hh:mm A')
        ) : (
          <Tag>No card</Tag>
        ),
    },
  ];

  const getActionsMenu = () => {
    const menuItems = [
      ...(canManageCards
        ? [
            {
              key: 'generate',
              label: (
                <>
                  <IdcardOutlined />
                  &nbsp; Generate New Cards
                </>
              ),
              onClick: handleGenerate,
            },
            { type: 'divider' as const },
          ]
        : []),
      {
        key: 'print',
        label: 'Print',
        icon: <PrinterOutlined />,
        children: [
          {
            key: 'print-meeting-cards',
            label: 'Naam-i-Mubarik Meeting Cards',
            onClick: handlePrintMeetingCards,
          },
          { type: 'divider' as const },
          {
            key: 'print-identity-cards',
            label: IDENTITY_CARD_LABELS[kind],
            onClick: handlePrintIdentityCards,
          },
        ],
      },
    ];

    return (
      <Dropdown menu={{ items: menuItems }}>
        <Button icon={<SettingOutlined />} />
      </Dropdown>
    );
  };

  const getTableHeader = () => {
    const filterProps = {
      kind,
      name,
      dutyId,
      dutyShiftId,
      jobId,
      card,
      setPageParams,
      refreshData: refetch,
    };

    return (
      <div className="list-table-header">
        <Space size={12} />
        <div className="list-table-header-utilities">
          <Space size={8}>
            <ListFilter {...filterProps} />
            {getActionsMenu()}
          </Space>
          <SecurityCardsFilterChips {...filterProps} />
        </div>
      </div>
    );
  };

  if (loading || !data?.pagedSecurityCardPeople) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  const { totalResults, data: rawRows } = data.pagedSecurityCardPeople;
  const rows = (rawRows ?? []).filter(
    (row): row is SecurityCardPersonRow => row?._id != null
  );

  const handlePageChange = (nextPageIndex: number, nextPageSize?: number) => {
    setPageParams({ pageIndex: nextPageIndex - 1, pageSize: nextPageSize ?? 20 });
  };

  return (
    <div className="list-container" ref={containerRef}>
      <Table
        rowKey="_id"
        className="list-table"
        dataSource={rows}
        columns={columns}
        title={getTableHeader}
        rowSelection={{
          selectedRowKeys: selectedRows.map(row => row._id),
          onChange: (_keys: React.Key[], nextRows: SecurityCardPersonRow[]) =>
            setSelectedRows(nextRows),
        }}
        bordered
        size="middle"
        tableLayout="fixed"
        pagination={false}
        scroll={{ y: scrollY }}
        footer={() => (
          <Pagination
            current={pageIndex + 1}
            pageSize={pageSize || 20}
            showSizeChanger
            showTotal={(total: number, range: [number, number]) =>
              `${range[0]}-${range[1]} of ${total} items`
            }
            onChange={handlePageChange}
            onShowSizeChange={handlePageChange}
            total={totalResults ?? 0}
          />
        )}
      />
    </div>
  );
};

export default List;
