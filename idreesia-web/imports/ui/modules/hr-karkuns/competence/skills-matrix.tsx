import React, { useState } from 'react';
import { type RouteComponentProps } from 'react-router';
import { useQuery } from '@apollo/client/react';
import { DownloadOutlined, SyncOutlined } from '@ant-design/icons';
import { Button, Empty, Flex, Pagination, Select, Space, Spin, Table, Tag, Tooltip } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import {
  KarkunCompetenceStatus,
  KarkunCompetenceStatusColors,
  KarkunCompetenceStatusNames,
  KarkunCompetencyLevelNames,
  type KarkunCompetenceStatusValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import { downloadReport } from 'meteor/idreesia-common/utilities';
import type { HrKarkunSkillsMatrixQuery } from 'meteor/idreesia-common/types/client-operations';
import { HrKarkunsSubModulePaths as paths } from '/imports/ui/modules/hr-karkuns';
import { usePageHelp } from '/imports/ui/modules/common/page-help';
import { PersonName } from '/imports/ui/modules/helpers/controls';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import { formatQmsDate } from '../common/qms/qms-display';
import { HR_KARKUN_QMS_DUTIES, HR_KARKUN_QMS_TEAMS, HR_KARKUN_SKILLS_MATRIX } from './gql';
import KarkunSkillsMatrixHelp from './skills-matrix-help';

type MatrixRow = NonNullable<
  NonNullable<NonNullable<HrKarkunSkillsMatrixQuery['hrKarkunSkillsMatrix']>['rows']>[number]
>;
type MatrixCell = NonNullable<NonNullable<MatrixRow['cells']>[number]>;

const DEFAULT_PAGE_SIZE = 50;
const LEGEND: KarkunCompetenceStatusValue[] = [
  KarkunCompetenceStatus.MET,
  KarkunCompetenceStatus.EXPIRING,
  KarkunCompetenceStatus.BELOW_LEVEL,
  KarkunCompetenceStatus.EXPIRED,
  KarkunCompetenceStatus.MISSING,
];

const dutyNames = (duties?: Array<{ name?: string | null } | null> | null) =>
  (duties ?? [])
    .map(duty => duty?.name)
    .filter(Boolean)
    .join(', ');

const cellTooltip = (cell: MatrixCell) => {
  const lines: string[] = [];
  if (cell.isRequired) {
    const requiredBy = dutyNames(cell.duties);
    lines.push(
      `Requires ${KarkunCompetencyLevelNames[cell.requiredLevel ?? 1]}${cell.isMandatory ? ' (mandatory)' : ''}${requiredBy ? ` for ${requiredBy}` : ''}`
    );
  } else {
    lines.push("Not required for this karkun's duties");
  }
  lines.push(cell.level ? `Holds ${KarkunCompetencyLevelNames[cell.level]}` : 'Not held');
  if (cell.expiresOn) lines.push(`Expires ${formatQmsDate(cell.expiresOn)}`);
  return lines.join(' · ');
};

const MatrixCellTag = ({ cell }: { cell: MatrixCell }) => {
  const status = cell.status as KarkunCompetenceStatusValue;
  if (status === KarkunCompetenceStatus.NOT_REQUIRED && !cell.level) return null;
  const label = cell.level ? `L${cell.level}` : '—';
  return (
    <Tooltip title={cellTooltip(cell)}>
      <Tag color={KarkunCompetenceStatusColors[status]} style={{ minWidth: 40, textAlign: 'center' }}>
        {label}
      </Tag>
    </Tooltip>
  );
};

/** Quality → Skills Matrix: karkuns against the competencies their duties require. */
const KarkunSkillsMatrix = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['HR - Karkuns', 'Quality', 'Skills Matrix']);
  usePageHelp(<KarkunSkillsMatrixHelp />);
  const { containerRef, scrollY } = useListScrollY();
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: ['dutyIds', 'teamId'],
  });
  const dutyIds = String(queryParams.dutyIds ?? '')
    .split(',')
    .filter(Boolean);
  const teamId = String(queryParams.teamId ?? '');

  const { data: dutiesData } = useQuery(HR_KARKUN_QMS_DUTIES);
  const { data: teamsData } = useQuery(HR_KARKUN_QMS_TEAMS);
  const { data, loading, refetch } = useQuery(HR_KARKUN_SKILLS_MATRIX, {
    variables: { dutyIds: dutyIds.length ? dutyIds : null, teamId: teamId || null },
    fetchPolicy: 'cache-and-network',
  });

  const handleExport = () =>
    downloadReport(
      'HrKarkunSkillsMatrix',
      teamId ? `${dutyIds.join(',')};${teamId}` : dutyIds.join(',')
    ).catch(() => message.error('The report could not be downloaded.', 5));

  const competencies = (data?.hrKarkunSkillsMatrix?.competencies ?? []).filter(c => c?._id);
  const rows = (data?.hrKarkunSkillsMatrix?.rows ?? []).filter(
    (row): row is MatrixRow => !!row?.personId
  );
  const dutyOptions = (dutiesData?.allMSDuties ?? [])
    .filter(duty => duty?._id && (duty.requirements ?? []).length > 0)
    .map(duty => ({ value: duty?._id as string, label: duty?.name }));
  // Teams of the duties chosen (of every duty listed, when none is).
  const teamDutyIds = (duties: string[]) =>
    new Set(duties.length ? duties : dutyOptions.map(option => option.value));
  const teamOptions = (teamsData?.allTeams ?? [])
    .filter(team => team?._id && teamDutyIds(dutyIds).has(team.dutyId ?? ''))
    .map(team => ({ value: team?._id as string, label: team?.name }))
    .sort((a, b) => (a.label ?? '').localeCompare(b.label ?? ''));

  const totalResults = rows.length;
  const maxPageIndex = Math.max(0, Math.ceil(totalResults / pageSize) - 1);
  const safePageIndex = Math.min(pageIndex, maxPageIndex);
  const pageData = rows.slice(safePageIndex * pageSize, safePageIndex * pageSize + pageSize);

  const columns = [
    {
      title: 'Karkun',
      key: 'person',
      width: 230,
      fixed: 'left' as const,
      render: (_t: unknown, row: MatrixRow) =>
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
      width: 150,
      render: (_t: unknown, row: MatrixRow) => dutyNames(row.duties),
    },
    ...competencies.map((competency, index) => ({
      title: competency?.name,
      key: competency?._id as string,
      width: 120,
      align: 'center' as const,
      render: (_t: unknown, row: MatrixRow) => {
        const cell = row.cells?.[index];
        return cell ? <MatrixCellTag cell={cell} /> : null;
      },
    })),
  ];

  const getTableHeader = () => (
    <div className="list-table-header">
      <Flex wrap="wrap" gap={4} align="center">
        {LEGEND.map(status => (
          <Tag key={status} color={KarkunCompetenceStatusColors[status]}>
            {KarkunCompetenceStatusNames[status]}
          </Tag>
        ))}
      </Flex>
      <div className="list-table-header-utilities">
        <Space size={8}>
          <Select
            mode="multiple"
            allowClear
            placeholder="All duties with requirements"
            style={{ minWidth: 280 }}
            maxTagCount="responsive"
            value={dutyIds}
            options={dutyOptions}
            optionFilterProp="label"
            onChange={(values: string[]) => {
              setPageIndex(0);
              // Keep the team only while its duty is still chosen.
              const team = (teamsData?.allTeams ?? []).find(item => item?._id === teamId);
              const keepTeam = !!team && teamDutyIds(values).has(team.dutyId ?? '');
              setPageParams({ dutyIds: values.join(','), teamId: keepTeam ? teamId : '' });
            }}
          />
          <Select
            allowClear
            showSearch
            placeholder="All teams"
            style={{ width: 200 }}
            value={teamId || undefined}
            options={teamOptions}
            optionFilterProp="label"
            onChange={(value?: string) => {
              setPageIndex(0);
              setPageParams({ teamId: value ?? '' });
            }}
          />
          <Button icon={<DownloadOutlined />} onClick={handleExport}>
            Excel
          </Button>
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
        rowKey="personId"
        dataSource={pageData}
        columns={columns}
        title={getTableHeader}
        bordered
        size="middle"
        tableLayout="fixed"
        pagination={false}
        scroll={{ x: 380 + competencies.length * 120, y: scrollY }}
        locale={{
          emptyText: (
            <Empty description="No duties require competencies yet. Set them on Setup → Duties & Shifts." />
          ),
        }}
        footer={() => (
          <Pagination
            current={safePageIndex + 1}
            pageSize={pageSize}
            showSizeChanger
            showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} karkuns`}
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

export default KarkunSkillsMatrix;
