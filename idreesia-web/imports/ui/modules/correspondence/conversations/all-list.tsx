import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import { useQuery } from '@apollo/client/react';
import { FilterOutlined, PlusCircleOutlined, SyncOutlined } from '@ant-design/icons';
import {
  Badge,
  Button,
  DatePicker,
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

import { ModuleNames } from 'meteor/idreesia-common/constants';
import {
  CONVERSATION_STATUSES,
  ConversationStatusNames,
  type ConversationStatusValue,
} from 'meteor/idreesia-common/constants/correspondence';
import { useBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import type { PagedAllCorrespondenceConversationsQuery } from 'meteor/idreesia-common/types/client-operations';
import { formatMobileNumber } from 'meteor/idreesia-common/utilities/mobile-number';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import { CORRESPONDENCE_ISSUE_CATEGORIES } from '../common/gql';
import useCorrespondenceAccess from '../common/use-correspondence-access';
import useInboxes from '../common/use-inboxes';
import SubModuleNames from '../submodule-names';
import { default as paths } from '../submodule-paths';
import {
  dateRangeLabel,
  endOfDay,
  startOfDay,
  toDateParam,
  toDateRange,
  type DateRange,
} from './date-params';
import { CategoryTags, ConversationStatusTag, formatDate, inboxNames } from './display';
import { PAGED_ALL_CORRESPONDENCE_CONVERSATIONS } from './gql';

type ConversationRow = NonNullable<
  NonNullable<
    PagedAllCorrespondenceConversationsQuery['pagedAllCorrespondenceConversations']
  >['data']
>[number];

interface FilterFormValues {
  searchText?: string;
  status?: string;
  inboxId?: string;
  issueCategoryId?: string;
  started?: DateRange;
  closed?: DateRange;
}

const CLEARED = {
  searchText: '',
  status: '',
  inboxId: '',
  issueCategoryId: '',
  startedFrom: '',
  startedTo: '',
  closedFrom: '',
  closedTo: '',
};
const PARAM_NAMES = [...Object.keys(CLEARED), 'pageIndex', 'pageSize'];

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

/**
 * Every conversation, active and closed, last started first. New ones are
 * started here, and sent to the inboxes.
 */
const AllConversationsList = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs([ModuleNames.correspondence, SubModuleNames.conversations]);
  const { inboxes } = useInboxes();
  const { canManageConversations } = useCorrespondenceAccess();

  const { containerRef, scrollY } = useListScrollY();
  const [filterForm] = Form.useForm<FilterFormValues>();
  const [filterOpen, setFilterOpen] = useState(false);
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: PARAM_NAMES,
  });

  const param = (name: string) => String(queryParams[name] ?? '');
  const searchText = param('searchText');
  const status = param('status');
  const inboxId = param('inboxId');
  const issueCategoryId = param('issueCategoryId');
  const startedFrom = param('startedFrom');
  const startedTo = param('startedTo');
  const closedFrom = param('closedFrom');
  const closedTo = param('closedTo');
  const pageIndex = Number(queryParams.pageIndex ?? 0) || 0;
  const pageSize = Number(queryParams.pageSize ?? 20) || 20;

  const { data: categoriesData } = useQuery(CORRESPONDENCE_ISSUE_CATEGORIES);
  const { data, loading, refetch } = useQuery(PAGED_ALL_CORRESPONDENCE_CONVERSATIONS, {
    fetchPolicy: 'cache-and-network',
    variables: {
      filter: {
        searchText: searchText || null,
        status: status || null,
        inboxId: inboxId || null,
        issueCategoryId: issueCategoryId || null,
        startedFrom: startOfDay(startedFrom),
        startedTo: endOfDay(startedTo),
        closedFrom: startOfDay(closedFrom),
        closedTo: endOfDay(closedTo),
        pageIndex: String(pageIndex),
        pageSize: String(pageSize),
      },
    },
  });

  const categories = categoriesData?.correspondenceIssueCategories ?? [];
  const rows = data?.pagedAllCorrespondenceConversations?.data ?? [];

  const chips: Array<{ key: string; label: string; clear: Record<string, string> }> = [];
  if (searchText) {
    chips.push({ key: 'searchText', label: `Search: ${searchText}`, clear: { searchText: '' } });
  }
  if (status) {
    chips.push({
      key: 'status',
      label: `Status: ${ConversationStatusNames[status as ConversationStatusValue] ?? status}`,
      clear: { status: '' },
    });
  }
  if (inboxId) {
    chips.push({
      key: 'inboxId',
      label: `Inbox: ${inboxes.find(item => item._id === inboxId)?.name ?? ''}`,
      clear: { inboxId: '' },
    });
  }
  if (issueCategoryId) {
    chips.push({
      key: 'issueCategoryId',
      label: `Category: ${categories.find(item => item._id === issueCategoryId)?.name ?? ''}`,
      clear: { issueCategoryId: '' },
    });
  }
  if (startedFrom || startedTo) {
    chips.push({
      key: 'started',
      label: `Started: ${dateRangeLabel(startedFrom, startedTo)}`,
      clear: { startedFrom: '', startedTo: '' },
    });
  }
  if (closedFrom || closedTo) {
    chips.push({
      key: 'closed',
      label: `Closed: ${dateRangeLabel(closedFrom, closedTo)}`,
      clear: { closedFrom: '', closedTo: '' },
    });
  }

  const openFilter = (nextOpen: boolean) => {
    if (nextOpen) {
      filterForm.setFieldsValue({
        searchText: searchText || undefined,
        status: status || undefined,
        inboxId: inboxId || undefined,
        issueCategoryId: issueCategoryId || undefined,
        started: toDateRange(startedFrom, startedTo),
        closed: toDateRange(closedFrom, closedTo),
      });
    }
    setFilterOpen(nextOpen);
  };

  const handleFilter = (values: FilterFormValues) => {
    setPageParams({
      pageIndex: 0,
      searchText: values.searchText?.trim() || '',
      status: values.status || '',
      inboxId: values.inboxId || '',
      issueCategoryId: values.issueCategoryId || '',
      startedFrom: toDateParam(values.started?.[0]),
      startedTo: toDateParam(values.started?.[1]),
      closedFrom: toDateParam(values.closed?.[0]),
      closedTo: toDateParam(values.closed?.[1]),
    });
    setFilterOpen(false);
  };

  const columns = [
    {
      title: 'Conversation',
      key: 'conversationNumber',
      width: 160,
      render: (_t: unknown, record: ConversationRow) => (
        <Link to={paths.conversationPath(record._id)}>{record.conversationNumber}</Link>
      ),
    },
    {
      title: 'Person',
      key: 'customer',
      render: (_t: unknown, record: ConversationRow) => (
        <span dir="auto">{record.customer?.name}</span>
      ),
    },
    {
      title: 'Phone Number',
      key: 'phoneNumber',
      width: 160,
      render: (_t: unknown, record: ConversationRow) => 
        formatMobileNumber(record.customer?.mobileNumber) || record.customer?.landlineNumber,
    },
    {
      title: 'Issue Categories',
      key: 'issueCategories',
      render: (_t: unknown, record: ConversationRow) => (
        <CategoryTags conversation={record} />
      ),
    },
    {
      title: 'Inboxes',
      key: 'inboxes',
      render: (_t: unknown, record: ConversationRow) => inboxNames(record.threads),
    },
    {
      title: 'Started',
      key: 'startedAt',
      width: 120,
      render: (_t: unknown, record: ConversationRow) => formatDate(record.startedAt),
    },
    {
      title: 'Closed',
      key: 'closedAt',
      width: 120,
      render: (_t: unknown, record: ConversationRow) => formatDate(record.closedAt),
    },
    {
      title: 'Status',
      key: 'status',
      width: 100,
      render: (_t: unknown, record: ConversationRow) => (
        <ConversationStatusTag value={record.status} />
      ),
    },
  ];

  const filterPanel = (
    <div className="list-filter-panel">
      <Form form={filterForm} layout="horizontal" style={{ width: '100%' }} onFinish={handleFilter}>
        <Form.Item
          name="searchText"
          label="Search"
          extra="Conversation number, person name, phone number, CNIC or message text"
          {...formItemLayout}
        >
          <Input allowClear dir="auto" />
        </Form.Item>
        <Form.Item name="status" label="Status" {...formItemLayout}>
          <Select
            allowClear
            options={CONVERSATION_STATUSES.map(value => ({
              value,
              label: ConversationStatusNames[value],
            }))}
          />
        </Form.Item>
        <Form.Item name="inboxId" label="Inbox" {...formItemLayout}>
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            options={inboxes.map(item => ({ value: item._id, label: item.name }))}
          />
        </Form.Item>
        <Form.Item name="issueCategoryId" label="Issue Category" {...formItemLayout}>
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            options={categories.map(item => ({ value: item._id, label: item.name }))}
          />
        </Form.Item>
        <Form.Item name="started" label="Started" {...formItemLayout}>
          <DatePicker.RangePicker
            format="DD MMM YYYY"
            allowEmpty={[true, true]}
            style={{ width: '100%' }}
          />
        </Form.Item>
        <Form.Item name="closed" label="Closed" {...formItemLayout}>
          <DatePicker.RangePicker
            format="DD MMM YYYY"
            allowEmpty={[true, true]}
            style={{ width: '100%' }}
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
        {canManageConversations ? (
          <Button
            type="primary"
            icon={<PlusCircleOutlined />}
            onClick={() => history.push(paths.newConversationPath)}
          >
            New Conversation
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
              onClick={() => setPageParams({ pageIndex: 0, ...CLEARED })}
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
          locale={{ emptyText: 'No conversations' }}
          footer={() => (
            <Pagination
              current={pageIndex + 1}
              pageSize={pageSize}
              showSizeChanger
              showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
              onChange={(page, size) => setPageParams({ pageIndex: page - 1, pageSize: size })}
              total={data?.pagedAllCorrespondenceConversations?.totalResults ?? 0}
            />
          )}
        />
      )}
    </div>
  );
};

export default AllConversationsList;
