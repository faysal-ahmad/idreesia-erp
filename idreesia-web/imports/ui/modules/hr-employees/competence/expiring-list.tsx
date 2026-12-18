import React from 'react';
import { type RouteComponentProps } from 'react-router';
import { useQuery } from '@apollo/client/react';
import { SyncOutlined } from '@ant-design/icons';
import { Button, Pagination, Select, Space, Spin, Table } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import { CompetencyLevelNames } from 'meteor/idreesia-common/constants/hr/qms';
import type { PagedExpiringCompetencesQuery } from 'meteor/idreesia-common/types/client-operations';
import { HrEmployeesSubModulePaths as paths } from '/imports/ui/modules/hr-employees';
import { usePageHelp } from '/imports/ui/modules/common/page-help';
import { PersonName } from '/imports/ui/modules/helpers/controls';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import { useAllJobs } from '../common/hooks';
import CompetenceStatusTag from '../common/qms/status-tag';
import { formatQmsDate } from '../common/qms/qms-display';
import { PAGED_EXPIRING_COMPETENCES } from './gql';
import ExpiringListHelp from './expiring-list-help';

type ExpiringRow = NonNullable<
  NonNullable<
    NonNullable<PagedExpiringCompetencesQuery['pagedExpiringCompetences']>['data']
  >[number]
> & { _id: string };

const WITHIN_OPTIONS = [
  { value: '0', label: 'Expired only' },
  { value: '30', label: 'Expired or within 30 days' },
  { value: '60', label: 'Expired or within 60 days' },
  { value: '90', label: 'Expired or within 90 days' },
  { value: '180', label: 'Expired or within 6 months' },
];

/** Quality → Expiring Competences: what has expired or will soon. */
const ExpiringList = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['HR - Employees', 'Quality', 'Expiring Competences']);
  usePageHelp(<ExpiringListHelp />);
  const { containerRef, scrollY } = useListScrollY();
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: ['withinDays', 'jobId', 'pageIndex', 'pageSize'],
    paramDefaultValues: { withinDays: '30' },
  });
  const withinDays = String(queryParams.withinDays ?? '30');
  const jobId = String(queryParams.jobId ?? '');
  const pageIndex = Number(queryParams.pageIndex ?? 0) || 0;
  const pageSize = Number(queryParams.pageSize ?? 20) || 20;

  const { allJobs } = useAllJobs();
  const { data, loading, refetch } = useQuery(PAGED_EXPIRING_COMPETENCES, {
    variables: {
      withinDays: Number(withinDays),
      jobId: jobId || null,
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    },
    fetchPolicy: 'cache-and-network',
  });

  const rows = (data?.pagedExpiringCompetences?.data ?? []).filter(
    (row): row is ExpiringRow => !!row?._id
  );

  const columns = [
    {
      title: 'Employee',
      key: 'person',
      render: (_t: unknown, row: ExpiringRow) =>
        row.person?._id ? (
          <PersonName
            person={{
              _id: row.person._id,
              name: row.person.sharedData?.name ?? '',
              imageUrl: row.person.sharedData?.imageUrl ?? undefined,
              imageThumbnailUrl: row.person.sharedData?.imageThumbnailUrl ?? undefined,
            }}
            onPersonNameClicked={() =>
              history.push(
                `${paths.employeeEditFormPath(row.personId as string)}?default-active-tab=competence`
              )
            }
          />
        ) : null,
    },
    {
      title: 'Job',
      key: 'job',
      width: 160,
      render: (_t: unknown, row: ExpiringRow) => row.person?.employeeData?.job?.name ?? '',
    },
    {
      title: 'Competency',
      key: 'competency',
      width: 220,
      render: (_t: unknown, row: ExpiringRow) => row.competency?.name,
    },
    {
      title: 'Level',
      key: 'level',
      width: 130,
      render: (_t: unknown, row: ExpiringRow) => (row.level ? CompetencyLevelNames[row.level] : ''),
    },
    {
      title: 'Expires',
      key: 'expiresOn',
      width: 120,
      render: (_t: unknown, row: ExpiringRow) => formatQmsDate(row.expiresOn),
    },
    {
      title: 'Status',
      key: 'status',
      width: 120,
      render: (_t: unknown, row: ExpiringRow) => <CompetenceStatusTag status={row.status} />,
    },
  ];

  const getTableHeader = () => (
    <div className="list-table-header">
      <div />
      <div className="list-table-header-utilities">
        <Space size={8}>
          <Select
            style={{ width: 230 }}
            value={withinDays}
            options={WITHIN_OPTIONS}
            onChange={value => setPageParams({ pageIndex: 0, withinDays: value })}
          />
          <Select
            allowClear
            placeholder="All jobs"
            style={{ width: 200 }}
            value={jobId || undefined}
            optionFilterProp="label"
            showSearch
            options={(allJobs ?? [])
              .filter(job => job?._id)
              .map(job => ({ value: job?._id as string, label: job?.name }))}
            onChange={value => setPageParams({ pageIndex: 0, jobId: value ?? '' })}
          />
          <Button
            icon={<SyncOutlined />}
            onClick={() => refetch().then(() => message.success('Data Reloaded', 2))}
            title="Reload Data"
          />
        </Space>
      </div>
    </div>
  );

  if (loading && !data) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="list-container" ref={containerRef}>
      <Table
        className="list-table"
        rowKey="_id"
        dataSource={rows}
        columns={columns}
        title={getTableHeader}
        bordered
        size="middle"
        tableLayout="fixed"
        pagination={false}
        scroll={{ y: scrollY }}
        locale={{ emptyText: 'Nothing expired or expiring' }}
        footer={() => (
          <Pagination
            current={pageIndex + 1}
            pageSize={pageSize}
            showSizeChanger
            showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
            onChange={(page, size) => setPageParams({ pageIndex: page - 1, pageSize: size })}
            total={data?.pagedExpiringCompetences?.totalResults ?? 0}
          />
        )}
      />
    </div>
  );
};

export default ExpiringList;
