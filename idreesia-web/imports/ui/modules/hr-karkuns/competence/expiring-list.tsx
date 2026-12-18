import React from 'react';
import { type RouteComponentProps } from 'react-router';
import { useQuery } from '@apollo/client/react';
import { SyncOutlined } from '@ant-design/icons';
import { Button, Pagination, Select, Space, Spin, Table } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import { KarkunCompetencyLevelNames } from 'meteor/idreesia-common/constants/hr/karkun-qms';
import type { PagedHrKarkunExpiringCompetencesQuery } from 'meteor/idreesia-common/types/client-operations';
import { HrKarkunsSubModulePaths as paths } from '/imports/ui/modules/hr-karkuns';
import { usePageHelp } from '/imports/ui/modules/common/page-help';
import { PersonName } from '/imports/ui/modules/helpers/controls';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import { useAllMSDuties } from '../common/hooks';
import KarkunCompetenceStatusTag from '../common/qms/status-tag';
import { formatQmsDate, karkunDutyNames } from '../common/qms/qms-display';
import { HR_KARKUN_QMS_SETTINGS, PAGED_HR_KARKUN_EXPIRING_COMPETENCES } from './gql';
import KarkunExpiringListHelp from './expiring-list-help';

type ExpiringRow = NonNullable<
  NonNullable<
    NonNullable<
      PagedHrKarkunExpiringCompetencesQuery['pagedHrKarkunExpiringCompetences']
    >['data']
  >[number]
> & { _id: string };

const WITHIN_OPTIONS = [
  { value: '0', label: 'Expired only' },
  { value: '30', label: 'Expired or within 30 days' },
  { value: '60', label: 'Expired or within 60 days' },
  { value: '90', label: 'Expired or within 90 days' },
  { value: '180', label: 'Expired or within 6 months' },
];

// The QMS settings' expiry warning, added to the choices when it isn't one of them.
const withinOptions = (warningDays: string) =>
  WITHIN_OPTIONS.some(option => option.value === warningDays)
    ? WITHIN_OPTIONS
    : [...WITHIN_OPTIONS, { value: warningDays, label: `Expired or within ${warningDays} days` }].sort(
        (a, b) => Number(a.value) - Number(b.value)
      );

/** Quality → Expiring Competences: what has expired or will soon. */
const KarkunExpiringList = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['HR - Karkuns', 'Quality', 'Expiring Competences']);
  usePageHelp(<KarkunExpiringListHelp />);
  const { containerRef, scrollY } = useListScrollY();
  // Opens on the "Expiry warning (days)" setting.
  const { data: settingsData, loading: settingsLoading } = useQuery(HR_KARKUN_QMS_SETTINGS);
  const warningDays = String(settingsData?.hrKarkunQmsSettings?.expiryWarningDays ?? 30);
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: ['withinDays', 'dutyId', 'pageIndex', 'pageSize'],
    paramDefaultValues: { withinDays: warningDays },
  });
  const withinDays = String(queryParams.withinDays || warningDays);
  const dutyId = String(queryParams.dutyId ?? '');
  const pageIndex = Number(queryParams.pageIndex ?? 0) || 0;
  const pageSize = Number(queryParams.pageSize ?? 20) || 20;

  const { allMSDuties } = useAllMSDuties();
  const { data, loading, refetch } = useQuery(PAGED_HR_KARKUN_EXPIRING_COMPETENCES, {
    variables: {
      withinDays: Number(withinDays),
      dutyId: dutyId || null,
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    },
    skip: settingsLoading,
    fetchPolicy: 'cache-and-network',
  });

  const rows = (data?.pagedHrKarkunExpiringCompetences?.data ?? []).filter(
    (row): row is ExpiringRow => !!row?._id
  );

  const columns = [
    {
      title: 'Karkun',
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
                `${paths.karkunsEditFormPath(row.personId as string)}?default-active-tab=quality`
              )
            }
          />
        ) : null,
    },
    {
      title: 'Duties',
      key: 'duties',
      width: 180,
      render: (_t: unknown, row: ExpiringRow) =>
        karkunDutyNames(row.person?.karkunData?.teams),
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
      render: (_t: unknown, row: ExpiringRow) =>
        row.level ? KarkunCompetencyLevelNames[row.level] : '',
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
      render: (_t: unknown, row: ExpiringRow) => <KarkunCompetenceStatusTag status={row.status} />,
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
            options={withinOptions(warningDays)}
            onChange={value => setPageParams({ pageIndex: 0, withinDays: value })}
          />
          <Select
            allowClear
            placeholder="All duties"
            style={{ width: 200 }}
            value={dutyId || undefined}
            optionFilterProp="label"
            showSearch
            options={(allMSDuties ?? [])
              .filter(duty => duty?._id)
              .map(duty => ({ value: duty?._id as string, label: duty?.name }))}
            onChange={value => setPageParams({ pageIndex: 0, dutyId: value ?? '' })}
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

  if ((loading || settingsLoading) && !data) {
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
            total={data?.pagedHrKarkunExpiringCompetences?.totalResults ?? 0}
          />
        )}
      />
    </div>
  );
};

export default KarkunExpiringList;
