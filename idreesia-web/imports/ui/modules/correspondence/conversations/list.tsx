import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import dayjs, { type Dayjs } from 'dayjs';
import { useQuery } from '@apollo/client/react';
import { FilterOutlined, PlusCircleOutlined, SyncOutlined } from '@ant-design/icons';
import {
  Badge,
  Button,
  DatePicker,
  Empty,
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
  ConversationStatus,
  ConversationStatusNames,
  type ConversationStatusValue,
} from 'meteor/idreesia-common/constants/correspondence';
import { useDynamicBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import type { PagedCorrespondenceConversationsQuery } from 'meteor/idreesia-common/types/client-operations';
import { formatMobileNumber } from 'meteor/idreesia-common/utilities/mobile-number';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import { CORRESPONDENCE_ISSUE_CATEGORIES } from '../common/gql';
import useCorrespondenceAccess from '../common/use-correspondence-access';
import useInboxes from '../common/use-inboxes';
import { default as paths } from '../submodule-paths';
import { CategoryTags, ConversationStatusTag, formatDateTime } from './display';
import { PAGED_CORRESPONDENCE_CONVERSATIONS } from './gql';

type ConversationRow = NonNullable<
  NonNullable<
    PagedCorrespondenceConversationsQuery['pagedCorrespondenceConversations']
  >['data']
>[number];

interface FilterFormValues {
  searchText?: string;
  status?: string;
  issueCategoryId?: string;
  dates?: [Dayjs | null, Dayjs | null] | null;
}

const PARAM_NAMES = [
  'searchText',
  'status',
  'issueCategoryId',
  'from',
  'to',
  'pageIndex',
  'pageSize',
];
const ALL = 'all';
const DATE_PARAM = 'YYYY-MM-DD';
const CLEARED = { searchText: '', status: ALL, issueCategoryId: '', from: '', to: '' };

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

const toDateParam = (value?: Dayjs | null) => (value ? value.format(DATE_PARAM) : '');
const fromDateParam = (value: string) => (value ? dayjs(value, DATE_PARAM) : null);

/** The conversations in an inbox, latest activity first. Shows the active ones by default. */
const ConversationsList = ({ match, history, location }: RouteComponentProps<{ inboxId: string }>) => {
  const { inboxId } = match.params;
  const { inboxes, loading: inboxesLoading } = useInboxes();
  const { canManageConversations } = useCorrespondenceAccess();
  const inbox = inboxes.find(item => item._id === inboxId);
  useDynamicBreadcrumbs([ModuleNames.correspondence, inbox?.name ?? 'Inbox']);

  const { containerRef, scrollY } = useListScrollY();
  const [filterForm] = Form.useForm<FilterFormValues>();
  const [filterOpen, setFilterOpen] = useState(false);
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: PARAM_NAMES,
    paramDefaultValues: { status: ConversationStatus.ACTIVE },
  });

  const param = (name: string) => String(queryParams[name] ?? '');
  const searchText = param('searchText');
  const status = param('status');
  const issueCategoryId = param('issueCategoryId');
  const from = param('from');
  const to = param('to');
  const pageIndex = Number(queryParams.pageIndex ?? 0) || 0;
  const pageSize = Number(queryParams.pageSize ?? 20) || 20;

  const { data: categoriesData } = useQuery(CORRESPONDENCE_ISSUE_CATEGORIES, { skip: !inbox });
  const { data, loading, refetch } = useQuery(PAGED_CORRESPONDENCE_CONVERSATIONS, {
    skip: !inbox,
    fetchPolicy: 'cache-and-network',
    variables: {
      inboxId,
      filter: {
        searchText: searchText || null,
        status: status === ALL ? null : status,
        issueCategoryId: issueCategoryId || null,
        activeFrom: from ? String(dayjs(from, DATE_PARAM).startOf('day').valueOf()) : null,
        activeTo: to ? String(dayjs(to, DATE_PARAM).endOf('day').valueOf()) : null,
        pageIndex: String(pageIndex),
        pageSize: String(pageSize),
      },
    },
  });

  if (inboxesLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!inbox) return <Empty description="Inbox not found" />;

  const categories = categoriesData?.correspondenceIssueCategories ?? [];
  const rows = data?.pagedCorrespondenceConversations?.data ?? [];

  const chips: Array<{ key: string; label: string; clear: Record<string, string> }> = [];
  if (searchText) {
    chips.push({ key: 'searchText', label: `Search: ${searchText}`, clear: { searchText: '' } });
  }
  if (status !== ALL) {
    chips.push({
      key: 'status',
      label: `Status: ${ConversationStatusNames[status as ConversationStatusValue] ?? status}`,
      clear: { status: ALL },
    });
  }
  if (issueCategoryId) {
    chips.push({
      key: 'issueCategoryId',
      label: `Category: ${categories.find(item => item._id === issueCategoryId)?.name ?? ''}`,
      clear: { issueCategoryId: '' },
    });
  }
  if (from || to) {
    const label = [from, to].map(value => fromDateParam(value)?.format('DD MMM YYYY') ?? '…');
    chips.push({
      key: 'dates',
      label: `Last activity: ${label.join(' – ')}`,
      clear: { from: '', to: '' },
    });
  }

  const openFilter = (nextOpen: boolean) => {
    if (nextOpen) {
      filterForm.setFieldsValue({
        searchText: searchText || undefined,
        status,
        issueCategoryId: issueCategoryId || undefined,
        dates: from || to ? [fromDateParam(from), fromDateParam(to)] : null,
      });
    }
    setFilterOpen(nextOpen);
  };

  const handleFilter = (values: FilterFormValues) => {
    setPageParams({
      pageIndex: 0,
      searchText: values.searchText?.trim() || '',
      status: values.status || ALL,
      issueCategoryId: values.issueCategoryId || '',
      from: toDateParam(values.dates?.[0]),
      to: toDateParam(values.dates?.[1]),
    });
    setFilterOpen(false);
  };

  const columns = [
    {
      title: 'Conversation',
      key: 'conversationNumber',
      width: 160,
      render: (_t: unknown, record: ConversationRow) => (
        <Link to={paths.conversationPath(inboxId, record._id)}>{record.conversationNumber}</Link>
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
        <CategoryTags categories={record.issueCategories} />
      ),
    },
    {
      title: 'Last Activity',
      key: 'lastActivityAt',
      width: 190,
      render: (_t: unknown, record: ConversationRow) => formatDateTime(record.lastActivityAt),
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
          extra="Conversation number, person name, phone number or message text"
          {...formItemLayout}
        >
          <Input allowClear dir="auto" />
        </Form.Item>
        <Form.Item name="status" label="Status" {...formItemLayout}>
          <Select
            options={[
              { value: ALL, label: 'All' },
              ...CONVERSATION_STATUSES.map(value => ({
                value,
                label: ConversationStatusNames[value],
              })),
            ]}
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
        <Form.Item name="dates" label="Last Activity" {...formItemLayout}>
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
        {canManageConversations && inbox.isActive ? (
          <Button
            type="primary"
            icon={<PlusCircleOutlined />}
            onClick={() => history.push(paths.newConversationPath(inboxId))}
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
              total={data?.pagedCorrespondenceConversations?.totalResults ?? 0}
            />
          )}
        />
      )}
    </div>
  );
};

export default ConversationsList;
