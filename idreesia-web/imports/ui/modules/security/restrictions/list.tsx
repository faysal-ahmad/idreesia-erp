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
  Input,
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
  SECURITY_RESTRICTION_STATES,
  SECURITY_RESTRICTION_TYPES,
  SecurityRestrictionState,
  SecurityRestrictionStateNames,
  SecurityRestrictionTypeNames,
  type SecurityRestrictionStateValue,
  type SecurityRestrictionTypeValue,
} from 'meteor/idreesia-common/constants/security';
import type { PagedSecurityRestrictionsQuery } from 'meteor/idreesia-common/types/client-operations';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';
import { usePageHelp } from '/imports/ui/modules/common/page-help';

import { default as paths } from '../submodule-paths';
import RestrictionsHelp from './list-help';
import { PAGED_SECURITY_RESTRICTIONS } from './gql';
import {
  RestrictionStateTag,
  RestrictionTypeTag,
  restrictionPeriod,
  restrictionPersonName,
  restrictionScopeName,
  useSecurityRestrictionAccess,
} from './restriction-display';
import RestrictionModal from './restriction-modal';

type RestrictionRow = NonNullable<
  NonNullable<
    NonNullable<PagedSecurityRestrictionsQuery['pagedSecurityRestrictions']>['data']
  >[number]
>;

interface FilterFormValues {
  text?: string;
  type?: string;
  state?: string;
}

const PARAM_NAMES = ['text', 'type', 'state', 'pageIndex', 'pageSize'];
const CLEARED = { text: '', type: '', state: 'all' };

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

/** Incidents & Quality → Ban / Watch List: who may not come in, and who is watched. */
const RestrictionsList = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['Security', 'Incidents & Quality', 'Ban / Watch List']);
  usePageHelp(<RestrictionsHelp />);
  const { containerRef, scrollY } = useListScrollY();
  const { canManage } = useSecurityRestrictionAccess();
  const [filterForm] = Form.useForm<FilterFormValues>();
  const [filterOpen, setFilterOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: PARAM_NAMES,
    paramDefaultValues: { state: SecurityRestrictionState.ACTIVE },
  });

  const param = (name: string) => String(queryParams[name] ?? '');
  const text = param('text');
  const type = param('type');
  const state = param('state');
  const pageIndex = Number(queryParams.pageIndex ?? 0) || 0;
  const pageSize = Number(queryParams.pageSize ?? 20) || 20;

  const { data, loading, refetch } = useQuery(PAGED_SECURITY_RESTRICTIONS, {
    variables: {
      text: text || null,
      type: type || null,
      state: state && state !== 'all' ? state : null,
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    },
  });
  const rows = (data?.pagedSecurityRestrictions?.data ?? []).filter(
    (row): row is RestrictionRow => !!row?._id
  );

  const chips: Array<{ key: string; label: string; clear: Record<string, string> }> = [];
  if (state && state !== 'all') {
    chips.push({
      key: 'state',
      label: `State: ${SecurityRestrictionStateNames[state as SecurityRestrictionStateValue] ?? state}`,
      clear: { state: 'all' },
    });
  }
  if (type) {
    chips.push({
      key: 'type',
      label: `Type: ${SecurityRestrictionTypeNames[type as SecurityRestrictionTypeValue] ?? type}`,
      clear: { type: '' },
    });
  }
  if (text) chips.push({ key: 'text', label: `Text: ${text}`, clear: { text: '' } });

  const openFilter = (nextOpen: boolean) => {
    if (nextOpen) {
      filterForm.setFieldsValue({
        text: text || undefined,
        type: type || undefined,
        state: state || 'all',
      });
    }
    setFilterOpen(nextOpen);
  };

  const handleFilter = (values: FilterFormValues) => {
    setPageParams({
      pageIndex: 0,
      text: values.text?.trim() || '',
      type: values.type || '',
      state: values.state || 'all',
    });
    setFilterOpen(false);
  };

  const columns = [
    {
      title: 'Person',
      key: 'person',
      render: (_t: unknown, record: RestrictionRow) => (
        <Link to={paths.restrictionPath(record._id as string)}>
          {restrictionPersonName(record) || '-'}
        </Link>
      ),
    },
    {
      title: 'CNIC',
      key: 'cnic',
      width: 160,
      render: (_t: unknown, record: RestrictionRow) =>
        record.person?.sharedData?.cnicNumber || record.cnicNumber || '-',
    },
    {
      title: 'Type',
      key: 'type',
      width: 100,
      render: (_t: unknown, record: RestrictionRow) => <RestrictionTypeTag value={record.type} />,
    },
    {
      title: 'Reason',
      key: 'reason',
      ellipsis: true,
      render: (_t: unknown, record: RestrictionRow) => record.reason,
    },
    {
      title: 'Applies To',
      key: 'scope',
      width: 120,
      render: (_t: unknown, record: RestrictionRow) => restrictionScopeName(record.scope),
    },
    {
      title: 'Effective',
      key: 'effective',
      width: 230,
      render: (_t: unknown, record: RestrictionRow) => restrictionPeriod(record),
    },
    {
      title: 'State',
      key: 'state',
      width: 100,
      render: (_t: unknown, record: RestrictionRow) => <RestrictionStateTag value={record.state} />,
    },
  ];

  const filterPanel = (
    <div className="list-filter-panel">
      <Form form={filterForm} layout="horizontal" style={{ width: '100%' }} onFinish={handleFilter}>
        <Form.Item name="text" label="Name / CNIC" {...formItemLayout}>
          <Input allowClear placeholder="Name, CNIC or phone number" />
        </Form.Item>
        <Form.Item name="state" label="State" {...formItemLayout}>
          <Select
            options={[
              { value: 'all', label: 'All' },
              ...SECURITY_RESTRICTION_STATES.map(value => ({
                value,
                label: SecurityRestrictionStateNames[value],
              })),
            ]}
          />
        </Form.Item>
        <Form.Item name="type" label="Type" {...formItemLayout}>
          <Select
            allowClear
            options={SECURITY_RESTRICTION_TYPES.map(value => ({
              value,
              label: SecurityRestrictionTypeNames[value],
            }))}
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
        {canManage ? (
          <Button type="primary" icon={<PlusCircleOutlined />} onClick={() => setCreating(true)}>
            Add to List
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
              showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
              onChange={(page, size) => setPageParams({ pageIndex: page - 1, pageSize: size })}
              total={data?.pagedSecurityRestrictions?.totalResults ?? 0}
            />
          )}
        />
      )}
      <RestrictionModal
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={restrictionId => history.push(paths.restrictionPath(restrictionId))}
      />
    </div>
  );
};

export default RestrictionsList;
