import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import { useQuery } from '@apollo/client/react';
import {
  FilterOutlined,
  PlusCircleOutlined,
  SyncOutlined,
  WarningOutlined,
} from '@ant-design/icons';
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
  Tooltip,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import {
  KARKUN_DOCUMENT_CATEGORIES,
  KARKUN_DOCUMENT_STATUSES,
  KarkunDocumentCategoryNames,
  KarkunDocumentStatus,
  KarkunDocumentStatusColors,
  KarkunDocumentStatusNames,
  type KarkunDocumentCategoryValue,
  type KarkunDocumentStatusValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import type { PagedHrKarkunDocumentsQuery } from 'meteor/idreesia-common/types/client-operations';
import { HrKarkunsSubModulePaths as paths } from '/imports/ui/modules/hr-karkuns';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';
import { usePageHelp } from '/imports/ui/modules/common/page-help';

import { formatQmsDate, useKarkunQmsAccess } from '../common/qms/qms-display';
import KarkunDocumentModal, { type KarkunDocumentModalTarget } from './document-modal';
import { PAGED_HR_KARKUN_DOCUMENTS } from './gql';
import KarkunDocumentsHelp from './list-help';

type DocumentRow = NonNullable<
  NonNullable<NonNullable<PagedHrKarkunDocumentsQuery['pagedHrKarkunDocuments']>['data']>[number]
>;

interface FilterFormValues {
  text?: string;
  category?: string;
  status?: string;
  reviewDue?: boolean;
}

const PARAM_NAMES = ['text', 'category', 'status', 'reviewDue', 'pageIndex', 'pageSize'];

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

/** "3 of 5", for how many acknowledged the current revision. */
export const formatAcknowledged = (document: {
  currentRevisionId?: string | null;
  audienceCount?: number | null;
  acknowledgedCount?: number | null;
}) => {
  if (!document.audienceCount) return '-';
  if (!document.currentRevisionId) return `0 of ${document.audienceCount}`;
  return `${document.acknowledgedCount ?? 0} of ${document.audienceCount}`;
};

/** Quality → Documents: the karkuns' controlled documents. */
const KarkunDocumentsList = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['HR - Karkuns', 'Quality', 'Documents']);
  usePageHelp(<KarkunDocumentsHelp />);
  const { containerRef, scrollY } = useListScrollY();
  const { canManageDocuments } = useKarkunQmsAccess();
  const [filterForm] = Form.useForm<FilterFormValues>();
  const [filterOpen, setFilterOpen] = useState(false);
  const [documentTarget, setDocumentTarget] = useState<KarkunDocumentModalTarget | null>(null);
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: PARAM_NAMES,
    paramDefaultValues: { status: KarkunDocumentStatus.ACTIVE },
  });

  const text = String(queryParams.text ?? '');
  const category = String(queryParams.category ?? '');
  const status = String(queryParams.status ?? '');
  const reviewDue = String(queryParams.reviewDue ?? '') === 'true';
  const pageIndex = Number(queryParams.pageIndex ?? 0) || 0;
  const pageSize = Number(queryParams.pageSize ?? 20) || 20;

  const { data, loading, refetch } = useQuery(PAGED_HR_KARKUN_DOCUMENTS, {
    variables: {
      text: text || null,
      category: category || null,
      status: status && status !== 'all' ? status : null,
      reviewDue: reviewDue || null,
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    },
  });

  const chips: Array<{ key: string; label: string; clear: Record<string, string> }> = [];
  if (text) chips.push({ key: 'text', label: `Search: ${text}`, clear: { text: '' } });
  if (category) {
    chips.push({
      key: 'category',
      label: `Category: ${KarkunDocumentCategoryNames[category as KarkunDocumentCategoryValue] ?? category}`,
      clear: { category: '' },
    });
  }
  if (status && status !== 'all') {
    chips.push({
      key: 'status',
      label: `Status: ${KarkunDocumentStatusNames[status as KarkunDocumentStatusValue] ?? status}`,
      clear: { status: 'all' },
    });
  }
  if (reviewDue) chips.push({ key: 'reviewDue', label: 'Review due', clear: { reviewDue: '' } });

  const openFilter = (nextOpen: boolean) => {
    if (nextOpen) {
      filterForm.setFieldsValue({
        text: text || undefined,
        category: category || undefined,
        status: status || 'all',
        reviewDue,
      });
    }
    setFilterOpen(nextOpen);
  };

  const handleFilter = (values: FilterFormValues) => {
    setPageParams({
      pageIndex: 0,
      text: values.text || '',
      category: values.category || '',
      status: values.status || 'all',
      reviewDue: values.reviewDue ? 'true' : '',
    });
    setFilterOpen(false);
  };

  const rows = (data?.pagedHrKarkunDocuments?.data ?? []).filter(
    (row): row is DocumentRow => !!row?._id
  );

  const columns = [
    {
      title: 'No.',
      key: 'documentNo',
      width: 140,
      render: (_t: unknown, record: DocumentRow) => (
        <Link to={paths.documentPath(record._id as string)}>{record.documentNo}</Link>
      ),
    },
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: 'Category',
      key: 'category',
      width: 150,
      render: (_t: unknown, record: DocumentRow) =>
        KarkunDocumentCategoryNames[record.category as KarkunDocumentCategoryValue] ?? record.category,
    },
    {
      title: 'Revision',
      key: 'revision',
      width: 90,
      render: (_t: unknown, record: DocumentRow) =>
        record.currentRevision?.revisionNo ? `Rev ${record.currentRevision.revisionNo}` : '-',
    },
    {
      title: 'Effective',
      key: 'effectiveDate',
      width: 120,
      render: (_t: unknown, record: DocumentRow) => formatQmsDate(record.effectiveDate) || '-',
    },
    {
      title: 'Review Due',
      key: 'reviewDueDate',
      width: 130,
      render: (_t: unknown, record: DocumentRow) =>
        record.reviewDueDate ? (
          <Space size={4}>
            {formatQmsDate(record.reviewDueDate)}
            {record.isReviewDue ? (
              <Tooltip title="The review is due">
                <WarningOutlined style={{ color: '#d97706' }} />
              </Tooltip>
            ) : null}
          </Space>
        ) : (
          '-'
        ),
    },
    {
      title: 'Acknowledged',
      key: 'acknowledged',
      width: 120,
      render: (_t: unknown, record: DocumentRow) => formatAcknowledged(record),
    },
    {
      title: 'Status',
      key: 'status',
      width: 100,
      render: (_t: unknown, record: DocumentRow) => (
        <Tag color={KarkunDocumentStatusColors[record.status as KarkunDocumentStatusValue]}>
          {KarkunDocumentStatusNames[record.status as KarkunDocumentStatusValue] ?? record.status}
        </Tag>
      ),
    },
  ];

  const filterPanel = (
    <div className="list-filter-panel" style={{ width: 520 }}>
      <Form form={filterForm} layout="horizontal" style={{ width: '100%' }} onFinish={handleFilter}>
        <Form.Item name="text" label="Search" {...formItemLayout}>
          <Input placeholder="Number or title" allowClear />
        </Form.Item>
        <Form.Item name="category" label="Category" {...formItemLayout}>
          <Select
            allowClear
            options={KARKUN_DOCUMENT_CATEGORIES.map(value => ({
              value,
              label: KarkunDocumentCategoryNames[value],
            }))}
          />
        </Form.Item>
        <Form.Item name="status" label="Status" {...formItemLayout}>
          <Select
            options={[
              { value: 'all', label: 'All' },
              ...KARKUN_DOCUMENT_STATUSES.map(value => ({ value, label: KarkunDocumentStatusNames[value] })),
            ]}
          />
        </Form.Item>
        <Form.Item
          name="reviewDue"
          label="Review"
          valuePropName="checked"
          {...formItemLayout}
        >
          <Checkbox>Only documents due for review</Checkbox>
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
        {canManageDocuments ? (
          <Button type="primary" icon={<PlusCircleOutlined />} onClick={() => setDocumentTarget({})}>
            New Document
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
                setPageParams({ pageIndex: 0, text: '', category: '', status: 'all', reviewDue: '' })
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
              total={data?.pagedHrKarkunDocuments?.totalResults ?? 0}
            />
          )}
        />
      )}
      <KarkunDocumentModal
        target={documentTarget}
        onClose={() => setDocumentTarget(null)}
        onCreated={documentId => history.push(paths.documentPath(documentId))}
      />
    </div>
  );
};

export default KarkunDocumentsList;
