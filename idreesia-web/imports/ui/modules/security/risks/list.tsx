import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import { useQuery } from '@apollo/client/react';
import { FilterOutlined, PlusCircleOutlined, SyncOutlined } from '@ant-design/icons';
import {
  Badge,
  Button,
  Checkbox,
  Flex,
  Form,
  Input,
  Pagination,
  Popover,
  Select,
  Space,
  Spin,
  Table,
  Tag,
  Typography,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import {
  SECURITY_RISK_LEVELS,
  SECURITY_RISK_STATUSES,
  SecurityRiskLevelNames,
  SecurityRiskStatusNames,
  type SecurityRiskLevelValue,
  type SecurityRiskStatusValue,
} from 'meteor/idreesia-common/constants/security';
import type { PagedSecurityRisksQuery } from 'meteor/idreesia-common/types/client-operations';
import { ALL_SECURITY_EVENTS } from '/imports/ui/modules/security/events/gql';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';
import { usePageHelp } from '/imports/ui/modules/common/page-help';

import { default as paths } from '../submodule-paths';
import { ALL_SECURITY_AREAS } from '../incidents/setup-gql';
import { formatIncidentDate } from '../incidents/incident-display';
import { PAGED_SECURITY_RISKS } from './gql';
import RiskModal from './risk-modal';
import { RiskLevelTag, RiskStatusTag, qmsPlace, useSecurityQmsAccess } from './qms-display';
import RisksHelp from './list-help';

type RiskRow = NonNullable<
  NonNullable<NonNullable<PagedSecurityRisksQuery['pagedSecurityRisks']>['data']>[number]
>;

interface FilterFormValues {
  status?: string;
  level?: string;
  eventId?: string;
  areaId?: string;
  text?: string;
  reviewOverdue?: boolean;
}

const PARAM_NAMES = ['status', 'level', 'eventId', 'areaId', 'text', 'reviewOverdue', 'pageIndex', 'pageSize'];
const CLEARED = { status: 'all', level: '', eventId: '', areaId: '', text: '', reviewOverdue: '' };

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

/** Incidents & Quality → Risk Register: what could go wrong, how badly, and what is done about it. */
const RisksList = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['Security', 'Incidents & Quality', 'Risk Register']);
  usePageHelp(<RisksHelp />);
  const { containerRef, scrollY } = useListScrollY();
  const { canManageRisks } = useSecurityQmsAccess();
  const [filterForm] = Form.useForm<FilterFormValues>();
  const [filterOpen, setFilterOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: PARAM_NAMES,
    paramDefaultValues: { status: 'active' },
  });
  const { data: areasData } = useQuery(ALL_SECURITY_AREAS);
  const { data: eventsData } = useQuery(ALL_SECURITY_EVENTS);

  const param = (name: string) => String(queryParams[name] ?? '');
  const status = param('status');
  const level = param('level');
  const eventId = param('eventId');
  const areaId = param('areaId');
  const text = param('text');
  const reviewOverdue = param('reviewOverdue') === 'true';
  const pageIndex = Number(queryParams.pageIndex ?? 0) || 0;
  const pageSize = Number(queryParams.pageSize ?? 20) || 20;

  const { data, loading, refetch } = useQuery(PAGED_SECURITY_RISKS, {
    variables: {
      statuses: status && status !== 'all' ? [status] : null,
      level: level || null,
      eventId: eventId || null,
      areaId: areaId || null,
      reviewOverdue: reviewOverdue || null,
      text: text || null,
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    },
  });

  const areas = (areasData?.allSecurityAreas ?? []).filter(area => area?._id);
  const events = [...(eventsData?.allSecurityEvents ?? [])]
    .filter(event => event?._id)
    .sort((a, b) => Number(b?.eventDate ?? 0) - Number(a?.eventDate ?? 0));
  const rows = (data?.pagedSecurityRisks?.data ?? []).filter((row): row is RiskRow => !!row?._id);
  const nameOf = (list: Array<{ _id?: string | null; name?: string | null } | null>, id: string) =>
    list.find(item => item?._id === id)?.name ?? id;

  const chips: Array<{ key: string; label: string; clear: Record<string, string> }> = [];
  if (status && status !== 'all') {
    chips.push({
      key: 'status',
      label: `Status: ${SecurityRiskStatusNames[status as SecurityRiskStatusValue] ?? status}`,
      clear: { status: 'all' },
    });
  }
  if (level) {
    chips.push({
      key: 'level',
      label: `Level: ${SecurityRiskLevelNames[level as SecurityRiskLevelValue] ?? level}`,
      clear: { level: '' },
    });
  }
  if (reviewOverdue) {
    chips.push({ key: 'reviewOverdue', label: 'Review overdue', clear: { reviewOverdue: '' } });
  }
  if (eventId) {
    chips.push({ key: 'eventId', label: `Event: ${nameOf(events, eventId)}`, clear: { eventId: '' } });
  }
  if (areaId) {
    chips.push({ key: 'areaId', label: `Area: ${nameOf(areas, areaId)}`, clear: { areaId: '' } });
  }
  if (text) chips.push({ key: 'text', label: `Text: ${text}`, clear: { text: '' } });

  const openFilter = (nextOpen: boolean) => {
    if (nextOpen) {
      filterForm.setFieldsValue({
        status: status || 'all',
        level: level || undefined,
        eventId: eventId || undefined,
        areaId: areaId || undefined,
        text: text || undefined,
        reviewOverdue,
      });
    }
    setFilterOpen(nextOpen);
  };

  const handleFilter = (values: FilterFormValues) => {
    setPageParams({
      pageIndex: 0,
      status: values.status || 'all',
      level: values.level || '',
      eventId: values.eventId || '',
      areaId: values.areaId || '',
      text: values.text?.trim() || '',
      reviewOverdue: values.reviewOverdue ? 'true' : '',
    });
    setFilterOpen(false);
  };

  const columns = [
    {
      title: 'Risk',
      key: 'riskNo',
      width: 160,
      render: (_t: unknown, record: RiskRow) => (
        <Link to={paths.riskPath(record._id as string)}>{record.riskNo}</Link>
      ),
    },
    {
      title: 'Title',
      key: 'title',
      ellipsis: true,
      render: (_t: unknown, record: RiskRow) => record.title,
    },
    {
      title: 'Where',
      key: 'where',
      width: 200,
      render: (_t: unknown, record: RiskRow) => qmsPlace(record) || 'All year',
    },
    {
      title: 'Level',
      key: 'level',
      width: 130,
      render: (_t: unknown, record: RiskRow) => <RiskLevelTag value={record.level} score={record.score} />,
    },
    {
      title: 'Residual',
      key: 'residual',
      width: 130,
      render: (_t: unknown, record: RiskRow) =>
        record.residualLevel ? (
          <RiskLevelTag value={record.residualLevel} score={record.residualScore} />
        ) : (
          '-'
        ),
    },
    {
      title: 'Owner',
      key: 'owner',
      width: 170,
      ellipsis: true,
      render: (_t: unknown, record: RiskRow) => record.owner?.sharedData?.name || '-',
    },
    {
      title: 'Next Review',
      key: 'reviewDate',
      width: 130,
      render: (_t: unknown, record: RiskRow) =>
        record.reviewDate ? (
          <Typography.Text type={record.reviewOverdue ? 'danger' : undefined}>
            {formatIncidentDate(record.reviewDate)}
          </Typography.Text>
        ) : (
          '-'
        ),
    },
    {
      title: 'Status',
      key: 'status',
      width: 100,
      render: (_t: unknown, record: RiskRow) => <RiskStatusTag value={record.status} />,
    },
  ];

  const selectOptions = (list: Array<{ _id?: string | null; name?: string | null } | null>) =>
    list.map(item => ({ value: item?._id as string, label: item?.name }));

  const filterPanel = (
    <div className="list-filter-panel">
      <Form form={filterForm} layout="horizontal" style={{ width: '100%' }} onFinish={handleFilter}>
        <Form.Item name="text" label="Text" {...formItemLayout}>
          <Input allowClear placeholder="Number or title" />
        </Form.Item>
        <Form.Item name="status" label="Status" {...formItemLayout}>
          <Select
            options={[
              { value: 'all', label: 'All' },
              ...SECURITY_RISK_STATUSES.map(value => ({ value, label: SecurityRiskStatusNames[value] })),
            ]}
          />
        </Form.Item>
        <Form.Item name="level" label="Level" {...formItemLayout}>
          <Select
            allowClear
            options={SECURITY_RISK_LEVELS.map(value => ({ value, label: SecurityRiskLevelNames[value] }))}
          />
        </Form.Item>
        <Form.Item name="eventId" label="Event" {...formItemLayout}>
          <Select allowClear showSearch optionFilterProp="label" options={selectOptions(events)} />
        </Form.Item>
        <Form.Item name="areaId" label="Area" {...formItemLayout}>
          <Select allowClear showSearch optionFilterProp="label" options={selectOptions(areas)} />
        </Form.Item>
        <Form.Item name="reviewOverdue" valuePropName="checked" wrapperCol={{ offset: 6, span: 18 }}>
          <Checkbox>Only risks overdue for review</Checkbox>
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
        {canManageRisks ? (
          <Button type="primary" icon={<PlusCircleOutlined />} onClick={() => setCreating(true)}>
            Add Risk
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
            <Button type="link" size="small" onClick={() => setPageParams({ pageIndex: 0, ...CLEARED })}>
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
              showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} risks`}
              onChange={(page, size) => setPageParams({ pageIndex: page - 1, pageSize: size })}
              total={data?.pagedSecurityRisks?.totalResults ?? 0}
            />
          )}
        />
      )}
      <RiskModal
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={riskId => history.push(paths.riskPath(riskId))}
      />
    </div>
  );
};

export default RisksList;
