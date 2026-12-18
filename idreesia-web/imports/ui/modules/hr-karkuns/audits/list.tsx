import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import { useQuery } from '@apollo/client/react';
import { FilterOutlined, PlusCircleOutlined, SyncOutlined } from '@ant-design/icons';
import {
  Badge,
  Button,
  Flex,
  Form,
  Pagination,
  Popover,
  Select,
  Space,
  Spin,
  Table,
  Tag,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import {
  KARKUN_AUDIT_STATUSES,
  KarkunAuditStatus,
  KarkunAuditStatusNames,
  type KarkunAuditStatusValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import type { PagedHrKarkunAuditsQuery } from 'meteor/idreesia-common/types/client-operations';
import { HrKarkunsSubModulePaths as paths } from '/imports/ui/modules/hr-karkuns';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';
import { usePageHelp } from '/imports/ui/modules/common/page-help';

import { useAllMSDuties } from '../common/hooks';
import { formatQmsDate, useKarkunQmsAccess } from '../common/qms/qms-display';
import KarkunAuditModal from './audit-modal';
import { KarkunAuditStatusTag } from './audit-tags';
import { ALL_HR_KARKUN_AUDIT_CHECKLISTS, PAGED_HR_KARKUN_AUDITS } from './gql';
import KarkunAuditsHelp from './list-help';

type AuditRow = NonNullable<
  NonNullable<NonNullable<PagedHrKarkunAuditsQuery['pagedHrKarkunAudits']>['data']>[number]
>;

interface FilterFormValues {
  status?: string;
  checklistId?: string;
  dutyId?: string;
}

const PARAM_NAMES = ['status', 'checklistId', 'dutyId', 'pageIndex', 'pageSize'];

// Planned or in progress.
const OPEN = 'open';
const OPEN_STATUSES = [KarkunAuditStatus.PLANNED, KarkunAuditStatus.IN_PROGRESS];

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

const statusLabel = (status: string) =>
  status === OPEN ? 'Open' : KarkunAuditStatusNames[status as KarkunAuditStatusValue] ?? status;

/** Quality → Audits: duty readiness audits and what they found. */
const KarkunAuditsList = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['HR - Karkuns', 'Quality', 'Audits']);
  usePageHelp(<KarkunAuditsHelp />);
  const { containerRef, scrollY } = useListScrollY();
  const { canManageCapa } = useKarkunQmsAccess();
  const { allMSDuties } = useAllMSDuties();
  const [filterForm] = Form.useForm<FilterFormValues>();
  const [filterOpen, setFilterOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: PARAM_NAMES,
    paramDefaultValues: { status: 'all' },
  });

  const status = String(queryParams.status ?? '');
  const checklistId = String(queryParams.checklistId ?? '');
  const dutyId = String(queryParams.dutyId ?? '');
  const pageIndex = Number(queryParams.pageIndex ?? 0) || 0;
  const pageSize = Number(queryParams.pageSize ?? 20) || 20;

  let statuses: string[] | null = null;
  if (status === OPEN) statuses = OPEN_STATUSES;
  else if (status && status !== 'all') statuses = [status];

  const { data, loading, refetch } = useQuery(PAGED_HR_KARKUN_AUDITS, {
    variables: {
      statuses,
      checklistId: checklistId || null,
      dutyId: dutyId || null,
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    },
  });
  const { data: checklistsData } = useQuery(ALL_HR_KARKUN_AUDIT_CHECKLISTS);
  const checklists = (checklistsData?.allHrKarkunAuditChecklists ?? []).filter(
    item => item?._id
  );
  const duties = (allMSDuties ?? []).filter(duty => duty?._id);

  const chips: Array<{ key: string; label: string; clear: Record<string, string> }> = [];
  if (status && status !== 'all') {
    chips.push({ key: 'status', label: `Status: ${statusLabel(status)}`, clear: { status: 'all' } });
  }
  if (checklistId) {
    const name = checklists.find(item => item?._id === checklistId)?.name ?? checklistId;
    chips.push({ key: 'checklistId', label: `Checklist: ${name}`, clear: { checklistId: '' } });
  }
  if (dutyId) {
    const name = duties.find(duty => duty?._id === dutyId)?.name ?? dutyId;
    chips.push({ key: 'dutyId', label: `Duty: ${name}`, clear: { dutyId: '' } });
  }

  const openFilter = (nextOpen: boolean) => {
    if (nextOpen) {
      filterForm.setFieldsValue({
        status: status || 'all',
        checklistId: checklistId || undefined,
        dutyId: dutyId || undefined,
      });
    }
    setFilterOpen(nextOpen);
  };

  const handleFilter = (values: FilterFormValues) => {
    setPageParams({
      pageIndex: 0,
      status: values.status || 'all',
      checklistId: values.checklistId || '',
      dutyId: values.dutyId || '',
    });
    setFilterOpen(false);
  };

  const rows = (data?.pagedHrKarkunAudits?.data ?? []).filter((row): row is AuditRow => !!row?._id);

  const columns = [
    {
      title: 'Audit',
      key: 'auditNo',
      width: 140,
      render: (_t: unknown, record: AuditRow) => (
        <Link to={paths.auditPath(record._id as string)}>{record.auditNo}</Link>
      ),
    },
    {
      title: 'Title',
      key: 'title',
      render: (_t: unknown, record: AuditRow) => record.title,
    },
    {
      title: 'Date',
      key: 'auditDate',
      width: 120,
      render: (_t: unknown, record: AuditRow) => formatQmsDate(record.auditDate),
    },
    {
      title: 'Checklist',
      key: 'checklistName',
      width: 200,
      render: (_t: unknown, record: AuditRow) => record.checklistName,
    },
    {
      title: 'Duties',
      key: 'duties',
      width: 200,
      render: (_t: unknown, record: AuditRow) =>
        (record.duties ?? []).length
          ? (record.duties ?? []).map(duty => duty?.name).join(', ')
          : 'Every duty',
    },
    {
      title: 'Auditor',
      key: 'auditor',
      width: 160,
      render: (_t: unknown, record: AuditRow) => record.auditor?.sharedData?.name || '-',
    },
    {
      title: 'Status',
      key: 'status',
      width: 120,
      render: (_t: unknown, record: AuditRow) => <KarkunAuditStatusTag value={record.status} />,
    },
  ];

  const filterPanel = (
    <div className="list-filter-panel" style={{ width: 460 }}>
      <Form form={filterForm} layout="horizontal" style={{ width: '100%' }} onFinish={handleFilter}>
        <Form.Item name="status" label="Status" {...formItemLayout}>
          <Select
            options={[
              { value: 'all', label: 'All' },
              { value: OPEN, label: 'Open' },
              ...KARKUN_AUDIT_STATUSES.map(value => ({
                value,
                label: KarkunAuditStatusNames[value],
              })),
            ]}
          />
        </Form.Item>
        <Form.Item name="checklistId" label="Checklist" {...formItemLayout}>
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            options={checklists.map(item => ({ value: item?._id as string, label: item?.name }))}
          />
        </Form.Item>
        <Form.Item
          name="dutyId"
          label="Duty"
          extra="Audits of the duty, and those of every duty."
          {...formItemLayout}
        >
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            options={duties.map(duty => ({ value: duty?._id as string, label: duty?.name }))}
          />
        </Form.Item>
        <Form.Item style={{ marginBottom: 0 }}>
          <Flex justify="flex-end">
            <Button type="primary" htmlType="submit">
              Search
            </Button>
          </Flex>
        </Form.Item>
      </Form>
    </div>
  );

  const getTableHeader = () => (
    <div className="list-table-header">
      <Space size={12}>
        {canManageCapa ? (
          <Button type="primary" icon={<PlusCircleOutlined />} onClick={() => setCreating(true)}>
            New Audit
          </Button>
        ) : null}
      </Space>
      <div className="list-table-header-utilities">
        <Space size={8}>
          <Popover
            trigger="click"
            placement="bottomRight"
            open={filterOpen}
            onOpenChange={openFilter}
            content={filterPanel}
          >
            <Badge count={chips.length} size="small" offset={[-2, 2]}>
              <Button icon={<FilterOutlined />}>Filter</Button>
            </Badge>
          </Popover>
          <Button
            icon={<SyncOutlined />}
            onClick={() => refetch().then(() => message.success('Data Reloaded', 2))}
            title="Reload Data"
          />
        </Space>
        {chips.length > 0 ? (
          <Flex wrap="wrap" gap={8} align="center" justify="flex-end" className="list-filter-chips">
            {chips.map(chip => (
              <Tag
                key={chip.key}
                closable
                onClose={event => {
                  event.preventDefault();
                  setPageParams({ pageIndex: 0, ...chip.clear });
                }}
              >
                {chip.label}
              </Tag>
            ))}
            <Button
              type="link"
              size="small"
              onClick={() =>
                setPageParams({ pageIndex: 0, status: 'all', checklistId: '', dutyId: '' })
              }
            >
              Clear all
            </Button>
          </Flex>
        ) : null}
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
          columns={columns}
          title={getTableHeader}
          bordered
          size="middle"
          tableLayout="fixed"
          pagination={false}
          scroll={{ y: scrollY }}
          footer={() => (
            <Pagination
              current={pageIndex + 1}
              pageSize={pageSize}
              showSizeChanger
              showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
              onChange={(page, size) => setPageParams({ pageIndex: page - 1, pageSize: size })}
              total={data?.pagedHrKarkunAudits?.totalResults ?? 0}
            />
          )}
        />
      )}
      <KarkunAuditModal
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={auditId => history.push(paths.auditPath(auditId))}
      />
    </div>
  );
};

export default KarkunAuditsList;
