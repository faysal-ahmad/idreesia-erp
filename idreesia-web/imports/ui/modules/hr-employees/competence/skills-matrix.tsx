import React, { useState } from 'react';
import { type RouteComponentProps } from 'react-router';
import { useQuery } from '@apollo/client/react';
import { DownloadOutlined, SyncOutlined } from '@ant-design/icons';
import { Button, Empty, Flex, Pagination, Select, Space, Spin, Table, Tag, Tooltip } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import {
  CompetenceStatus,
  CompetenceStatusColors,
  CompetenceStatusNames,
  CompetencyLevelNames,
  type CompetenceStatusValue,
} from 'meteor/idreesia-common/constants/hr/qms';
import { downloadReport } from 'meteor/idreesia-common/utilities';
import type { SkillsMatrixQuery } from 'meteor/idreesia-common/types/client-operations';
import { HrEmployeesSubModulePaths as paths } from '/imports/ui/modules/hr-employees';
import { usePageHelp } from '/imports/ui/modules/common/page-help';
import { PersonName } from '/imports/ui/modules/helpers/controls';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import { useAllJobs } from '../common/hooks';
import { formatQmsDate } from '../common/qms/qms-display';
import { SKILLS_MATRIX } from './gql';
import SkillsMatrixHelp from './skills-matrix-help';

type MatrixRow = NonNullable<
  NonNullable<NonNullable<SkillsMatrixQuery['skillsMatrix']>['rows']>[number]
>;
type MatrixCell = NonNullable<NonNullable<MatrixRow['cells']>[number]>;

const DEFAULT_PAGE_SIZE = 50;
const LEGEND: CompetenceStatusValue[] = [
  CompetenceStatus.MET,
  CompetenceStatus.EXPIRING,
  CompetenceStatus.BELOW_LEVEL,
  CompetenceStatus.EXPIRED,
  CompetenceStatus.MISSING,
];

const cellTooltip = (cell: MatrixCell) => {
  const lines: string[] = [];
  if (cell.isRequired) {
    lines.push(
      `Requires ${CompetencyLevelNames[cell.requiredLevel ?? 1]}${cell.isMandatory ? ' (mandatory)' : ''}`
    );
  } else {
    lines.push("Not required for this person's job");
  }
  lines.push(cell.level ? `Holds ${CompetencyLevelNames[cell.level]}` : 'Not held');
  if (cell.expiresOn) lines.push(`Expires ${formatQmsDate(cell.expiresOn)}`);
  return lines.join(' · ');
};

const MatrixCellTag = ({ cell }: { cell: MatrixCell }) => {
  const status = cell.status as CompetenceStatusValue;
  if (status === CompetenceStatus.NOT_REQUIRED && !cell.level) return null;
  const label = cell.level ? `L${cell.level}` : '—';
  return (
    <Tooltip title={cellTooltip(cell)}>
      <Tag color={CompetenceStatusColors[status]} style={{ minWidth: 40, textAlign: 'center' }}>
        {label}
      </Tag>
    </Tooltip>
  );
};

/** Quality → Skills Matrix: employees against the competencies their jobs require. */
const SkillsMatrix = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['HR - Employees', 'Quality', 'Skills Matrix']);
  usePageHelp(<SkillsMatrixHelp />);
  const { containerRef, scrollY } = useListScrollY();
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: ['jobIds'],
  });
  const jobIds = String(queryParams.jobIds ?? '')
    .split(',')
    .filter(Boolean);

  const { allJobs } = useAllJobs();
  const { data, loading, refetch } = useQuery(SKILLS_MATRIX, {
    variables: { jobIds: jobIds.length ? jobIds : null },
    fetchPolicy: 'cache-and-network',
  });

  const competencies = (data?.skillsMatrix?.competencies ?? []).filter(c => c?._id);
  const rows = (data?.skillsMatrix?.rows ?? []).filter((row): row is MatrixRow => !!row?.personId);
  const jobOptions = (allJobs ?? [])
    .filter(job => job?._id && (job.requirements ?? []).length > 0)
    .map(job => ({ value: job?._id as string, label: job?.name }));

  const handleExport = () =>
    downloadReport('HrSkillsMatrix', jobIds.join(',')).catch(() =>
      message.error('The report could not be downloaded.', 5)
    );

  const totalResults = rows.length;
  const maxPageIndex = Math.max(0, Math.ceil(totalResults / pageSize) - 1);
  const safePageIndex = Math.min(pageIndex, maxPageIndex);
  const pageData = rows.slice(safePageIndex * pageSize, safePageIndex * pageSize + pageSize);

  const columns = [
    {
      title: 'Employee',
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
                `${paths.employeeEditFormPath(row.personId as string)}?default-active-tab=competence`
              )
            }
          />
        ) : null,
    },
    {
      title: 'Job',
      key: 'job',
      width: 150,
      render: (_t: unknown, row: MatrixRow) => row.job?.name ?? '',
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
          <Tag key={status} color={CompetenceStatusColors[status]}>
            {CompetenceStatusNames[status]}
          </Tag>
        ))}
      </Flex>
      <div className="list-table-header-utilities">
        <Space size={8}>
          <Select
            mode="multiple"
            allowClear
            placeholder="All jobs with requirements"
            style={{ minWidth: 280 }}
            maxTagCount="responsive"
            value={jobIds}
            options={jobOptions}
            optionFilterProp="label"
            onChange={(values: string[]) => {
              setPageIndex(0);
              setPageParams({ jobIds: values.join(',') });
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
            <Empty description="No jobs require competencies yet. Set them on Setup → Jobs." />
          ),
        }}
        footer={() => (
          <Pagination
            current={safePageIndex + 1}
            pageSize={pageSize}
            showSizeChanger
            showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} employees`}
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

export default SkillsMatrix;
