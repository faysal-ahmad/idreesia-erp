import React from 'react';
import { SyncOutlined } from '@ant-design/icons';
import { Button, Space, Table, Tag } from 'antd';

import type { MehfilCoordinationLocationByIdQuery } from 'meteor/idreesia-common/types/client-operations';
import { message } from '/imports/ui/antd-feedback';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

type CommitteeRow = NonNullable<
  NonNullable<
    NonNullable<
      MehfilCoordinationLocationByIdQuery['mehfilCoordinationLocationById']
    >['committees']
  >[number]
>;

interface Props {
  committees: CommitteeRow[];
  loading: boolean;
  onRefresh(): Promise<unknown>;
}

/** The committees of a location, to look at only: Admin manages them. */
const LocationCommittees = ({ committees, loading, onRefresh }: Props) => {
  const { containerRef, scrollY } = useListScrollY();

  const handleRefresh = () => {
    onRefresh()
      .then(() => {
        message.success('Data Reloaded', 2);
      })
      .catch((error: Error) => {
        message.error(error.message, 5);
      });
  };

  const columns = [
    {
      title: 'Name',
      key: 'name',
      render: (_text: unknown, { name, color }: CommitteeRow) => (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <span>{name}</span>
          {color ? <Tag color={color}>&nbsp;</Tag> : null}
        </div>
      ),
    },
    { title: 'Members', dataIndex: 'memberCount', key: 'members', width: 100 },
    { title: 'Guests', dataIndex: 'guestCount', key: 'guests', width: 100 },
    {
      title: 'Observers',
      dataIndex: 'observerCount',
      key: 'observers',
      width: 100,
    },
  ];

  const getTableHeader = () => (
    <div className="list-table-header">
      <Space size={12} />
      <div className="list-table-header-utilities">
        <Space size={8}>
          <Button
            icon={<SyncOutlined />}
            onClick={handleRefresh}
            title="Reload Data"
          />
        </Space>
      </div>
    </div>
  );

  return (
    <div className="list-container" ref={containerRef}>
      <Table<CommitteeRow>
        className="list-table"
        rowKey={row => row._id as string}
        dataSource={committees}
        columns={columns}
        title={getTableHeader}
        loading={loading}
        bordered
        size="middle"
        tableLayout="fixed"
        pagination={false}
        scroll={{ y: scrollY }}
      />
    </div>
  );
};

export default LocationCommittees;
