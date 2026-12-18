import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { LockOutlined, SyncOutlined } from '@ant-design/icons';
import { Button, Pagination, Space, Spin, Table } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import type { PagedSecurityIncidentsQuery } from 'meteor/idreesia-common/types/client-operations';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import { default as paths } from '../submodule-paths';
import { PAGED_SECURITY_INCIDENTS } from './gql';
import {
  IncidentSeverityTag,
  IncidentStatusTag,
  formatIncidentDateTime,
  incidentPlace,
} from './incident-display';

type IncidentRow = NonNullable<
  NonNullable<NonNullable<PagedSecurityIncidentsQuery['pagedSecurityIncidents']>['data']>[number]
>;

interface Props {
  personId: string;
}

/** Every incident that names a person: their record across incidents. */
const PersonIncidents = ({ personId }: Props) => {
  const { containerRef, scrollY } = useListScrollY();
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const { data, loading, refetch } = useQuery(PAGED_SECURITY_INCIDENTS, {
    variables: { personId, pageIndex: String(pageIndex), pageSize: String(pageSize) },
  });
  const rows = (data?.pagedSecurityIncidents?.data ?? []).filter(
    (row): row is IncidentRow => !!row?._id
  );

  const getTableHeader = () => (
    <div className="list-table-header">
      <Space size={12} />
      <div className="list-table-header-utilities">
        <Space size={8}>
          <Button
            icon={<SyncOutlined />}
            onClick={() => refetch().then(() => message.success('Data Reloaded', 2))}
            title="Reload Data"
          />
        </Space>
      </div>
    </div>
  );

  return (
    <div className="list-container" ref={containerRef}>
      {loading && !data ? (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <Spin size="large" />
        </div>
      ) : (
        <Table
          className="list-table"
          rowKey="_id"
          dataSource={rows}
          title={getTableHeader}
          bordered
          size="middle"
          tableLayout="fixed"
          pagination={false}
          scroll={{ y: scrollY }}
          locale={{ emptyText: 'No incidents name this person.' }}
          columns={[
            {
              title: 'Incident',
              key: 'incidentNo',
              width: 170,
              render: (_t: unknown, record: IncidentRow) => (
                <Link to={paths.incidentPath(record._id as string)}>
                  {record.incidentNo}
                  {record.isRestricted ? (
                    <LockOutlined style={{ marginLeft: 6 }} title="Restricted" />
                  ) : null}
                </Link>
              ),
            },
            { title: 'Title', key: 'title', render: (_t: unknown, r: IncidentRow) => r.title },
            {
              title: 'Happened',
              key: 'occurredAt',
              width: 180,
              render: (_t: unknown, r: IncidentRow) => formatIncidentDateTime(r.occurredAt),
            },
            {
              title: 'Category',
              key: 'category',
              width: 170,
              render: (_t: unknown, r: IncidentRow) => r.category?.name ?? '-',
            },
            {
              title: 'Where',
              key: 'where',
              width: 200,
              render: (_t: unknown, r: IncidentRow) => incidentPlace(r) || '-',
            },
            {
              title: 'Severity',
              key: 'severity',
              width: 100,
              render: (_t: unknown, r: IncidentRow) => <IncidentSeverityTag value={r.severity} />,
            },
            {
              title: 'Status',
              key: 'status',
              width: 130,
              render: (_t: unknown, r: IncidentRow) => <IncidentStatusTag value={r.status} />,
            },
          ]}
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
              total={data?.pagedSecurityIncidents?.totalResults ?? 0}
            />
          )}
        />
      )}
    </div>
  );
};

export default PersonIncidents;
