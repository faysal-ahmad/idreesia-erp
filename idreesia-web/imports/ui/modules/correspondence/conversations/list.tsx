import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import { useQuery } from '@apollo/client/react';
import { FilterOutlined, SyncOutlined } from '@ant-design/icons';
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
  CONVERSATION_STATES,
  ConversationState,
} from 'meteor/idreesia-common/constants/correspondence';
import { useDynamicBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import type { PagedCorrespondenceConversationsQuery } from 'meteor/idreesia-common/types/client-operations';
import { formatMobileNumber } from 'meteor/idreesia-common/utilities/mobile-number';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import { CORRESPONDENCE_ISSUE_CATEGORIES } from '../common/gql';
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
import {
  CallerFollowedUpTag,
  FollowUpDate,
  formatDateTime,
  issueCategoryName,
  stateName,
  StateTag,
} from './display';
import {
  PAGED_CORRESPONDENCE_CONVERSATIONS,
  PAGED_CORRESPONDENCE_CONVERSATIONS_IN_STATE,
} from './gql';
import PersonConversationsPanel from './person-conversations-panel';
import SearchBox from './search-box';

type AnyConversation = NonNullable<
  NonNullable<PagedCorrespondenceConversationsQuery['pagedCorrespondenceConversations']>['data']
>[number];
// The count is only there on All Conversations.
type ConversationRow = Omit<AnyConversation, 'otherConversationCount'> &
  Partial<Pick<AnyConversation, 'otherConversationCount'>>;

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

/** All conversations, latest activity first, or those in the state in the URL, longest waiting first. */
const ConversationsList = ({
  match,
  history,
  location,
}: RouteComponentProps<{ state?: string }>) => {
  const { state } = match.params;
  useDynamicBreadcrumbs([
    ModuleNames.correspondence,
    SubModuleNames.conversations,
    state ? stateName(state) : 'All Conversations',
  ]);

  const { containerRef, scrollY } = useListScrollY();
  const [filterForm] = Form.useForm<FilterFormValues>();
  const [filterOpen, setFilterOpen] = useState(false);
  // Reloading also reloads what is under the expanded rows.
  const [reloadCount, setReloadCount] = useState(0);
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: PARAM_NAMES,
  });

  const isFollowUps = state === ConversationState.PENDING_FOLLOWUP;
  const isClosed = state === ConversationState.CLOSED;
  // The page of a state only has the search box; the other filters are for all conversations.
  const dateFilters = state ? [] : DATE_FILTERS;

  const param = (name: string) => String(queryParams[name] ?? '');
  const listParam = (name: string) => param(name).split(',').filter(Boolean);
  const searchText = param('searchText');
  const states = state ? [] : listParam('states');
  const issueCategoryIds = state ? [] : listParam('issueCategoryIds');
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
    skip: !!state,
    fetchPolicy: 'cache-and-network',
    variables: { filter: { ...filter, states } },
  });
  const inState = useQuery(PAGED_CORRESPONDENCE_CONVERSATIONS_IN_STATE, {
    skip: !state,
    fetchPolicy: 'cache-and-network',
    variables: { state: state ?? '', filter },
  });
  const { loading, refetch } = state ? inState : all;
  // While searching, the previous rows stay, and with them the search box and its focus.
  const inStateData = inState.data ?? (inState.loading ? inState.previousData : undefined);
  const page = state
    ? inStateData?.pagedCorrespondenceConversationsInState
    : all.data?.pagedCorrespondenceConversations;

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

  // Replaces the URL, so that going back doesn't go through everything typed.
  const handleSearch = (value: string) => {
    const { pathname, search } = history.location;
    const params = new URLSearchParams(search);
    params.set('searchText', value);
    params.set('pageIndex', '0');
    history.replace(`${pathname}?${params.toString()}`);
  };

  const conversationColumn = {
    title: 'Conversation',
    key: 'conversationNumber',
    width: 150,
    render: (_t: unknown, record: ConversationRow) => (
      <Link
        to={{
          pathname: paths.conversationPath(record._id, state),
          state: { listSearch: location.search },
        }}
      >
        {record.conversationNumber}
      </Link>
    ),
  };
  const personColumn = {
    title: 'Person',
    key: 'customer',
    render: (_t: unknown, record: ConversationRow) => (
      <span dir="auto">{record.customer?.name}</span>
    ),
  };
  const columns = [
    ...(state ? [conversationColumn, personColumn] : [personColumn, conversationColumn]),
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
          <span dir="auto">{issueCategoryName(record)}</span>
          <CallerFollowedUpTag at={record.callerFollowedUpAt} />
        </Space>
      ),
    },
    ...(state
      ? []
      : [
          {
            title: 'State',
            key: 'state',
            width: 190,
            render: (_t: unknown, record: ConversationRow) => <StateTag value={record.state} />,
          },
        ]),
    ...(state && !isFollowUps
      ? [
          {
            title: isClosed ? 'Closed' : 'Waiting Since',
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
        <Form.Item name="states" label="State" {...formItemLayout}>
          <Select
            mode="multiple"
            allowClear
            optionFilterProp="label"
            options={CONVERSATION_STATES.map(value => ({ value, label: stateName(value) }))}
          />
        </Form.Item>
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

  const handleReload = async () => {
    setReloadCount(count => count + 1);
    await refetch();
    message.success('Data Reloaded', 2);
  };

  const getTableHeader = () => (
    <div className="list-table-header">
      {state ? (
        <SearchBox value={searchText} loading={loading} onSearch={handleSearch} />
      ) : (
        <div />
      )}
      <div className="list-table-header-utilities">
        <Space size={8}>
          {state ? null : (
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
          )}
          <Button icon={<SyncOutlined />} onClick={handleReload} title="Reload Data" />
        </Space>
        {!state && chips.length > 0 ? (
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
          expandable={
            state
              ? undefined
              : {
                  expandedRowRender: (record: ConversationRow) =>
                    record.customer ? (
                      <PersonConversationsPanel
                        key={reloadCount}
                        customerId={record.customer._id}
                        conversationId={record._id}
                        listSearch={location.search}
                      />
                    ) : null,
                  rowExpandable: (record: ConversationRow) =>
                    (record.otherConversationCount ?? 0) > 0,
                }
          }
          locale={{ emptyText: 'No conversations' }}
          footer={() => (
            <Pagination
              current={pageIndex + 1}
              pageSize={pageSize}
              showSizeChanger
              showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
              onChange={(pageNumber, size) =>
                setPageParams({
                  pageIndex: pageNumber - 1,
                  pageSize: size,
                  searchText: encodeURIComponent(searchText),
                })
              }
              total={page?.totalResults ?? 0}
            />
          )}
        />
      )}
    </div>
  );
};

/** Starts afresh for each state, so that one never shows the rows of another. */
const ConversationsListPage = (props: RouteComponentProps<{ state?: string }>) => (
  <ConversationsList key={props.match.params.state ?? 'all'} {...props} />
);

export default ConversationsListPage;
