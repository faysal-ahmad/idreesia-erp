import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import { useQuery } from '@apollo/client/react';
import { FilterOutlined, PhoneOutlined, SyncOutlined } from '@ant-design/icons';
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
  CONVERSATION_STATES,
  ConversationState,
} from 'meteor/idreesia-common/constants/correspondence';
import { useDynamicBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import type { PagedCorrespondenceConversationsQuery } from 'meteor/idreesia-common/types/client-operations';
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
import { CallerFollowedUpTag, FollowUpDate, formatDateTime, stateName, StateTag } from './display';
import {
  PAGED_CORRESPONDENCE_INBOX_CONVERSATIONS,
  PAGED_CORRESPONDENCE_CONVERSATIONS,
} from './gql';

type ConversationRow = NonNullable<
  NonNullable<PagedCorrespondenceConversationsQuery['pagedCorrespondenceConversations']>['data']
>[number];

interface FilterFormValues {
  searchText?: string;
  states?: string[];
  issueCategoryIds?: string[];
  followUp?: DateRange;
  started?: DateRange;
  closed?: DateRange;
}

/** The date filters: the form field, its label, and the names in the URL. */
const DATE_FILTERS = [
  { name: 'followUp', label: 'Followup Date', from: 'followUpFrom', to: 'followUpTo' },
  { name: 'started', label: 'Started', from: 'startedFrom', to: 'startedTo' },
  { name: 'closed', label: 'Closed', from: 'closedFrom', to: 'closedTo' },
] as const;

const CLEARED: Record<string, string> = {
  searchText: '',
  states: '',
  issueCategoryIds: '',
  followUpFrom: '',
  followUpTo: '',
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
 * Conversations: all of them, latest activity first, or those in the state
 * of the inbox in the URL, longest waiting first. Calls are logged from the
 * list of all conversations.
 */
const ConversationsList = ({
  match,
  history,
  location,
}: RouteComponentProps<{ inboxId?: string }>) => {
  const { inboxId } = match.params;
  const { inboxes, loading: inboxesLoading } = useInboxes();
  const { canManageConversations } = useCorrespondenceAccess();
  const inbox = inboxes.find(item => item._id === inboxId);
  useDynamicBreadcrumbs([
    ModuleNames.correspondence,
    inboxId ? (inbox?.name ?? 'Inbox') : SubModuleNames.conversations,
  ]);

  const { containerRef, scrollY } = useListScrollY();
  const [filterForm] = Form.useForm<FilterFormValues>();
  const [filterOpen, setFilterOpen] = useState(false);
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: PARAM_NAMES,
  });

  const isFollowUps = inbox?.state === ConversationState.PENDING_FOLLOWUP;
  // An inbox has conversations of one state, which decides what its dates can be.
  const dateFilters = DATE_FILTERS.filter(
    ({ name }) => !inboxId || name === 'started' || (name === 'followUp' && isFollowUps)
  );

  const param = (name: string) => String(queryParams[name] ?? '');
  const listParam = (name: string) => param(name).split(',').filter(Boolean);
  const searchText = param('searchText');
  const states = inboxId ? [] : listParam('states');
  const issueCategoryIds = listParam('issueCategoryIds');
  const pageIndex = Number(queryParams.pageIndex ?? 0) || 0;
  const pageSize = Number(queryParams.pageSize ?? 20) || 20;

  const filter = {
    searchText: searchText || null,
    issueCategoryIds,
    ...Object.fromEntries(
      dateFilters.flatMap(({ from, to }) => [
        [from, startOfDay(param(from))],
        [to, endOfDay(param(to))],
      ])
    ),
    pageIndex: String(pageIndex),
    pageSize: String(pageSize),
  };
  const { data: categoriesData } = useQuery(CORRESPONDENCE_ISSUE_CATEGORIES);
  const all = useQuery(PAGED_CORRESPONDENCE_CONVERSATIONS, {
    skip: !!inboxId,
    fetchPolicy: 'cache-and-network',
    variables: { filter: { ...filter, states } },
  });
  const ofInbox = useQuery(PAGED_CORRESPONDENCE_INBOX_CONVERSATIONS, {
    skip: !inbox?.state,
    fetchPolicy: 'cache-and-network',
    variables: { inboxId: inboxId ?? '', filter },
  });
  const { loading, refetch } = inboxId ? ofInbox : all;
  const page = inboxId
    ? ofInbox.data?.pagedCorrespondenceInboxConversations
    : all.data?.pagedCorrespondenceConversations;

  if (inboxId && inboxesLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (inboxId && !inbox) return <Empty description="Inbox not found" />;
  if (inbox && !inbox.state) {
    return (
      <Empty description="This inbox has no state yet, so it lists nothing. It is chosen in Manage Inboxes." />
    );
  }

  const categories = categoriesData?.correspondenceIssueCategories ?? [];

  const chips: Array<{ key: string; label: string; clear: Record<string, string> }> = [];
  if (searchText) {
    chips.push({ key: 'searchText', label: `Search: ${searchText}`, clear: { searchText: '' } });
  }
  if (states.length) {
    chips.push({
      key: 'states',
      label: `State: ${states.map(stateName).join(', ')}`,
      clear: { states: '' },
    });
  }
  if (issueCategoryIds.length) {
    chips.push({
      key: 'issueCategoryIds',
      label: `Category: ${issueCategoryIds
        .map(id => categories.find(item => item._id === id)?.name ?? '')
        .join(', ')}`,
      clear: { issueCategoryIds: '' },
    });
  }
  dateFilters.forEach(({ name, label, from, to }) => {
    if (param(from) || param(to)) {
      chips.push({
        key: name,
        label: `${label}: ${dateRangeLabel(param(from), param(to))}`,
        clear: { [from]: '', [to]: '' },
      });
    }
  });

  const openFilter = (nextOpen: boolean) => {
    if (nextOpen) {
      filterForm.setFieldsValue({
        searchText: searchText || undefined,
        states,
        issueCategoryIds,
        ...Object.fromEntries(
          dateFilters.map(({ name, from, to }) => [name, toDateRange(param(from), param(to))])
        ),
      });
    }
    setFilterOpen(nextOpen);
  };

  const handleFilter = (values: FilterFormValues) => {
    setPageParams({
      pageIndex: 0,
      searchText: values.searchText?.trim() || '',
      states: (values.states ?? []).join(','),
      issueCategoryIds: (values.issueCategoryIds ?? []).join(','),
      ...Object.fromEntries(
        dateFilters.flatMap(({ name, from, to }) => [
          [from, toDateParam(values[name]?.[0])],
          [to, toDateParam(values[name]?.[1])],
        ])
      ),
    });
    setFilterOpen(false);
  };

  const columns = [
    {
      title: 'Conversation',
      key: 'conversationNumber',
      width: 150,
      render: (_t: unknown, record: ConversationRow) => (
        <Link
          to={{
            pathname: paths.conversationPath(record._id, inboxId),
            state: { listSearch: location.search },
          }}
        >
          {record.conversationNumber}
        </Link>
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
      width: 150,
      render: (_t: unknown, record: ConversationRow) =>
        formatMobileNumber(record.customer?.mobileNumber) || record.customer?.landlineNumber,
    },
    {
      title: 'Issue Category',
      key: 'issueCategory',
      render: (_t: unknown, record: ConversationRow) => (
        <Space size={[4, 4]} wrap>
          <span dir="auto">{record.issueCategory?.name}</span>
          <CallerFollowedUpTag at={record.callerFollowedUpAt} />
        </Space>
      ),
    },
    ...(inboxId
      ? []
      : [
          {
            title: 'State',
            key: 'state',
            width: 190,
            render: (_t: unknown, record: ConversationRow) => <StateTag value={record.state} />,
          },
        ]),
    ...(inboxId && !isFollowUps
      ? [
          {
            title: 'Waiting Since',
            key: 'stateSince',
            width: 190,
            render: (_t: unknown, record: ConversationRow) => formatDateTime(record.stateSince),
          },
        ]
      : []),
    ...(isFollowUps
      ? [
          {
            title: 'Followup Date',
            key: 'followUpDate',
            width: 190,
            render: (_t: unknown, record: ConversationRow) => (
              <FollowUpDate value={record.followUpDate} />
            ),
          },
        ]
      : []),
    {
      title: 'Last Activity',
      key: 'lastActivityAt',
      width: 190,
      render: (_t: unknown, record: ConversationRow) => formatDateTime(record.lastActivityAt),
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
        {inboxId ? null : (
          <Form.Item name="states" label="State" {...formItemLayout}>
            <Select
              mode="multiple"
              allowClear
              optionFilterProp="label"
              options={CONVERSATION_STATES.map(value => ({ value, label: stateName(value) }))}
            />
          </Form.Item>
        )}
        <Form.Item name="issueCategoryIds" label="Issue Category" {...formItemLayout}>
          <Select
            mode="multiple"
            allowClear
            optionFilterProp="label"
            options={categories.map(item => ({ value: item._id, label: item.name }))}
          />
        </Form.Item>
        {dateFilters.map(({ name, label }) => (
          <Form.Item key={name} name={name} label={label} {...formItemLayout}>
            <DatePicker.RangePicker
              format="DD MMM YYYY"
              allowEmpty={[true, true]}
              style={{ width: '100%' }}
            />
          </Form.Item>
        ))}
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
        {canManageConversations && !inboxId ? (
          <Button
            type="primary"
            icon={<PhoneOutlined />}
            onClick={() => history.push(paths.logCallPath)}
          >
            Log a Call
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
      {loading && !page ? (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <Spin size="large" />
        </div>
      ) : (
        <Table
          className="list-table"
          rowKey="_id"
          dataSource={page?.data ?? []}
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
              onChange={(pageNumber, size) =>
                setPageParams({ pageIndex: pageNumber - 1, pageSize: size })
              }
              total={page?.totalResults ?? 0}
            />
          )}
        />
      )}
    </div>
  );
};

export default ConversationsList;
