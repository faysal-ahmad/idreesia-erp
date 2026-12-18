import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import { useQuery } from '@apollo/client/react';
import { FilterOutlined, SyncOutlined } from '@ant-design/icons';
import {
  Badge,
  Button,
  Checkbox,
  Flex,
  Form,
  Pagination,
  Popover,
  Select,
  Space,
  Spin,
  Table,
  Tag,
  Typography,
} from 'antd';

import { useBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import {
  OPEN_VISIT_ACTION_ITEM_STATUSES,
  VISIT_ACTION_ITEM_STATUSES,
  VisitActionItemStatusNames,
  type VisitActionItemStatusValue,
} from 'meteor/idreesia-common/constants/mehfil-coordination-visits';
import type { PagedMehfilCoordinationVisitActionItemsQuery } from 'meteor/idreesia-common/types/client-operations';
import { message } from '/imports/ui/antd-feedback';
import {
  CITY_MEHFIL_TYPES,
  LocationPickerField,
  PersonPickerField,
  useReferenceLocations,
  type PickedPerson,
} from '/imports/ui/modules/helpers/controls';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import { useMehfilCoordinationAccess } from '../common/use-mehfil-coordination-access';
import { default as paths } from '../submodule-paths';
import ActionItemModal, { type ActionItemTarget } from '../visits/action-item-modal';
import { PAGED_VISIT_ACTION_ITEMS, visitKarkunSource } from '../visits/gql';
import { useActionItemColumns } from '../visits/use-action-item-columns';
import { formatVisitDates } from '../visits/visit-display';

type ActionItemRow = NonNullable<
  NonNullable<
    NonNullable<
      PagedMehfilCoordinationVisitActionItemsQuery['pagedMehfilCoordinationVisitActionItems']
    >['data']
  >[number]
>;

interface FilterFormValues {
  status?: string;
  assignee?: PickedPerson | null;
  locationId?: string;
  overdue?: boolean;
}

// Open or in progress.
const OPEN = 'open-all';
const REFETCH_QUERIES = ['pagedMehfilCoordinationVisitActionItems'];
const PARAM_NAMES = [
  'status',
  'assigneeId',
  'assigneeName',
  'locationId',
  'overdue',
  'pageIndex',
  'pageSize',
];
const CLEARED = {
  status: 'all',
  assigneeId: '',
  assigneeName: '',
  locationId: '',
  overdue: '',
};

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

const statusesOf = (status: string): string[] | null => {
  if (status === OPEN) return OPEN_VISIT_ACTION_ITEM_STATUSES;
  return status && status !== 'all' ? [status] : null;
};

/** The action items of every visit, to follow up on. */
const VisitActionItemsList = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['Mehfil Coordination', 'Visit Action Items']);
  const { containerRef, scrollY } = useListScrollY();
  const { canManageVisits } = useMehfilCoordinationAccess();
  const [filterForm] = Form.useForm<FilterFormValues>();
  const [filterOpen, setFilterOpen] = useState(false);
  const [editing, setEditing] = useState<ActionItemTarget | null>(null);
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: PARAM_NAMES,
    paramDefaultValues: { status: OPEN },
  });
  const { locations } = useReferenceLocations(CITY_MEHFIL_TYPES);

  const param = (name: string) => String(queryParams[name] ?? '');
  const status = param('status');
  const assigneeId = param('assigneeId');
  const assigneeName = param('assigneeName');
  const locationId = param('locationId');
  const overdue = param('overdue') === 'true';
  const pageIndex = Number(param('pageIndex')) || 0;
  const pageSize = Number(param('pageSize')) || 20;

  const { data, loading, refetch } = useQuery(PAGED_VISIT_ACTION_ITEMS, {
    variables: {
      filter: {
        statuses: statusesOf(status),
        assigneeId: assigneeId || null,
        locationId: locationId || null,
        overdue: overdue || null,
        pageIndex: String(pageIndex),
        pageSize: String(pageSize),
      },
    },
    fetchPolicy: 'cache-and-network',
  });
  const page = data?.pagedMehfilCoordinationVisitActionItems;
  const rows = (page?.data ?? []).filter((item): item is ActionItemRow => !!item);

  // setPageParams writes the values into the URL as they are.
  const changeParams = (params: Record<string, string | number>) =>
    setPageParams({ assigneeName: encodeURIComponent(assigneeName), ...params });

  const chips: Array<{ key: string; label: string; clear: Record<string, string> }> = [];
  if (status && status !== 'all') {
    const label =
      status === OPEN
        ? 'Not finished'
        : VisitActionItemStatusNames[status as VisitActionItemStatusValue] ?? status;
    chips.push({ key: 'status', label: `Status: ${label}`, clear: { status: 'all' } });
  }
  if (overdue) chips.push({ key: 'overdue', label: 'Overdue', clear: { overdue: '' } });
  if (assigneeId) {
    chips.push({
      key: 'assigneeId',
      label: `Assigned to: ${assigneeName}`,
      clear: { assigneeId: '', assigneeName: '' },
    });
  }
  if (locationId) {
    const name = locations.find(item => item._id === locationId)?.name ?? '…';
    chips.push({ key: 'locationId', label: `Location: ${name}`, clear: { locationId: '' } });
  }

  const openFilter = (nextOpen: boolean) => {
    if (nextOpen) {
      filterForm.setFieldsValue({
        status: status || 'all',
        assignee: assigneeId ? { _id: assigneeId, name: assigneeName } : null,
        locationId: locationId || undefined,
        overdue,
      });
    }
    setFilterOpen(nextOpen);
  };

  const handleFilter = (values: FilterFormValues) => {
    changeParams({
      pageIndex: 0,
      status: values.status || 'all',
      assigneeId: values.assignee?._id ?? '',
      assigneeName: encodeURIComponent(values.assignee?.name ?? ''),
      locationId: values.locationId ?? '',
      overdue: values.overdue ? 'true' : '',
    });
    setFilterOpen(false);
  };

  const itemColumns = useActionItemColumns<ActionItemRow>({
    refetchQueries: REFETCH_QUERIES,
    canEdit: item => canManageVisits && item.visit?.status !== 'cancelled',
    showActions: canManageVisits,
    showLocation: true,
    onEdit: item => setEditing({ ...item, item }),
  });
  const visitColumn = {
    title: 'Visit',
    key: 'visit',
    width: 210,
    render: (_: unknown, { visit }: ActionItemRow) =>
      visit ? (
        <>
          <Link to={`${paths.visitPath(visit._id)}?default-active-tab=action-items`}>
            {visit.title}
          </Link>
          <div>
            <Typography.Text type="secondary">
              {formatVisitDates(visit.startDate, visit.endDate)}
            </Typography.Text>
          </div>
        </>
      ) : null,
  };
  const columns = [itemColumns[0], visitColumn, ...itemColumns.slice(1)];

  const filterPanel = (
    <div className="list-filter-panel">
      <Form
        name="visitActionItemsFilter"
        form={filterForm}
        layout="horizontal"
        style={{ width: '100%' }}
        onFinish={handleFilter}
      >
        <Form.Item name="status" label="Status" {...formItemLayout}>
          <Select
            options={[
              { value: 'all', label: 'All' },
              { value: OPEN, label: 'Not finished' },
              ...VISIT_ACTION_ITEM_STATUSES.map(value => ({
                value: value as string,
                label: VisitActionItemStatusNames[value],
              })),
            ]}
          />
        </Form.Item>
        <PersonPickerField
          fieldName="assignee"
          fieldLabel="Assigned To"
          source={visitKarkunSource}
          drawerTitle="Select an Assignee"
          fieldLayout={formItemLayout}
        />
        <LocationPickerField
          fieldName="locationId"
          fieldLabel="City / Mehfil"
          types={CITY_MEHFIL_TYPES}
          fieldLayout={formItemLayout}
          allowClear
        />
        <Form.Item name="overdue" valuePropName="checked" wrapperCol={{ offset: 6, span: 18 }}>
          <Checkbox>Only overdue items</Checkbox>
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

  const header = () => (
    <div className="list-table-header">
      <Space size={12} />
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
                  changeParams({ pageIndex: 0, ...chip.clear });
                }}
              >
                {chip.label}
              </Tag>
            ))}
            <Button
              type="link"
              size="small"
              onClick={() => changeParams({ pageIndex: 0, ...CLEARED })}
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
          title={header}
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
              showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} action items`}
              onChange={(nextPage, size) =>
                changeParams({ pageIndex: nextPage - 1, pageSize: size })
              }
              total={page?.totalResults ?? 0}
            />
          )}
        />
      )}
      <ActionItemModal
        target={editing}
        refetchQueries={REFETCH_QUERIES}
        onClose={() => setEditing(null)}
      />
    </div>
  );
};

export default VisitActionItemsList;
