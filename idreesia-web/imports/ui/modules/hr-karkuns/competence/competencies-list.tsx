import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import {
  DeleteOutlined,
  PlusCircleOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import {
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Pagination,
  Popconfirm,
  Select,
  Space,
  Spin,
  Switch,
  Table,
  Tag,
  Tooltip,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import {
  KARKUN_COMPETENCY_CATEGORIES,
  KarkunCompetencyCategory,
  KarkunCompetencyCategoryNames,
  type KarkunCompetencyCategoryValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import type { AllHrKarkunCompetenciesQuery } from 'meteor/idreesia-common/types/client-operations';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import KarkunQmsSettingsButton from './qms-settings';
import {
  ALL_HR_KARKUN_COMPETENCIES,
  CREATE_HR_KARKUN_COMPETENCY,
  REMOVE_HR_KARKUN_COMPETENCY,
  UPDATE_HR_KARKUN_COMPETENCY,
} from './gql';

type CompetencyRow = NonNullable<NonNullable<AllHrKarkunCompetenciesQuery['allHrKarkunCompetencies']>[number]> & {
  _id: string;
};

interface FormValues {
  name: string;
  category: string;
  validityMonths?: number | null;
  description?: string;
  isActive: boolean;
}

const DEFAULT_PAGE_SIZE = 20;

const formItemLayout = {
  labelCol: { span: 7 },
  wrapperCol: { span: 17 },
};

export const describeValidity = (months?: number | null) => {
  if (!months) return 'Never expires';
  if (months % 12 === 0) return months === 12 ? '1 year' : `${months / 12} years`;
  return months === 1 ? '1 month' : `${months} months`;
};

/** Setup → Competencies: what duties can require and karkuns hold. */
const KarkunCompetenciesList = () => {
  useBreadcrumbs(['HR - Karkuns', 'Setup', 'Competencies']);
  const { containerRef, scrollY } = useListScrollY();
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [form] = Form.useForm<FormValues>();
  const [editing, setEditing] = useState<CompetencyRow | null>(null);
  const [open, setOpen] = useState(false);
  const { data, loading, refetch } = useQuery(ALL_HR_KARKUN_COMPETENCIES);
  const options = { refetchQueries: ['allHrKarkunCompetencies'] };
  const [createCompetency, { loading: creating }] = useMutation(CREATE_HR_KARKUN_COMPETENCY, options);
  const [updateCompetency, { loading: updating }] = useMutation(UPDATE_HR_KARKUN_COMPETENCY, options);
  const [removeCompetency] = useMutation(REMOVE_HR_KARKUN_COMPETENCY, options);

  const competencies = (data?.allHrKarkunCompetencies ?? []).filter(
    (row): row is CompetencyRow => !!row?._id
  );

  const handleNew = () => {
    setEditing(null);
    form.setFieldsValue({
      name: '',
      category: KarkunCompetencyCategory.SKILL,
      validityMonths: null,
      description: '',
      isActive: true,
    });
    setOpen(true);
  };

  const handleEdit = (record: CompetencyRow) => {
    setEditing(record);
    form.setFieldsValue({
      name: record.name ?? '',
      category: record.category ?? KarkunCompetencyCategory.SKILL,
      validityMonths: record.validityMonths ?? null,
      description: record.description ?? '',
      isActive: !!record.isActive,
    });
    setOpen(true);
  };

  const handleSave = async () => {
    let values: FormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    const variables = {
      name: values.name,
      category: values.category,
      validityMonths: values.validityMonths || null,
      description: values.description || null,
      isActive: values.isActive,
    };
    try {
      if (editing) {
        await updateCompetency({ variables: { _id: editing._id, ...variables } });
        message.success('Competency updated', 2);
      } else {
        await createCompetency({ variables });
        message.success('Competency created', 2);
      }
      setOpen(false);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  const onPaginationChange = (page: number, nextPageSize?: number) => {
    setPageIndex(page - 1);
    if (nextPageSize != null) setPageSize(nextPageSize);
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  const totalResults = competencies.length;
  const maxPageIndex = Math.max(0, Math.ceil(totalResults / pageSize) - 1);
  const safePageIndex = Math.min(pageIndex, maxPageIndex);
  const pageData = competencies.slice(safePageIndex * pageSize, safePageIndex * pageSize + pageSize);

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: CompetencyRow) => (
        <Button type="link" style={{ padding: 0, height: 'auto' }} onClick={() => handleEdit(record)}>
          {text}
        </Button>
      ),
    },
    {
      title: 'Category',
      key: 'category',
      width: 150,
      render: (_t: unknown, record: CompetencyRow) =>
        KarkunCompetencyCategoryNames[record.category as KarkunCompetencyCategoryValue] ?? record.category,
    },
    {
      title: 'Valid For',
      key: 'validityMonths',
      width: 150,
      render: (_t: unknown, record: CompetencyRow) => describeValidity(record.validityMonths),
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: 'Status',
      key: 'isActive',
      width: 110,
      render: (_t: unknown, record: CompetencyRow) =>
        record.isActive ? <Tag color="green">Active</Tag> : <Tag>Inactive</Tag>,
    },
    {
      key: 'action',
      width: 60,
      render: (_t: unknown, record: CompetencyRow) =>
        record.usedCount ? null : (
          <div className="list-actions-column">
            <Popconfirm
              title="Are you sure you want to delete this competency?"
              onConfirm={() =>
                removeCompetency({ variables: { _id: record._id } })
                  .then(() => message.success('Competency deleted', 2))
                  .catch((error: Error) => message.error(error.message, 5))
              }
              okText="Yes"
              cancelText="No"
            >
              <Tooltip title="Delete">
                <DeleteOutlined className="list-actions-icon" />
              </Tooltip>
            </Popconfirm>
          </div>
        ),
    },
  ];

  const getTableHeader = () => (
    <div className="list-table-header">
      <Space size={12}>
        <Button type="primary" icon={<PlusCircleOutlined />} onClick={handleNew}>
          New Competency
        </Button>
      </Space>
      <div className="list-table-header-utilities">
        <Space size={8}>
          <KarkunQmsSettingsButton />
          <Button
            icon={<SyncOutlined />}
            onClick={() => refetch().then(() => message.success('Data Reloaded', 2))}
            title="Reload Data"
          />
        </Space>
      </div>
    </div>
  );

  return (
    <>
      <div className="list-container" ref={containerRef}>
        <Table
          className="list-table"
          rowKey="_id"
          dataSource={pageData}
          columns={columns}
          title={getTableHeader}
          bordered
          size="middle"
          tableLayout="fixed"
          pagination={false}
          scroll={{ y: scrollY }}
          footer={() => (
            <Pagination
              current={safePageIndex + 1}
              pageSize={pageSize}
              showSizeChanger
              showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
              onChange={onPaginationChange}
              onShowSizeChange={onPaginationChange}
              total={totalResults}
            />
          )}
        />
      </div>
      <Modal
        title={editing ? 'Edit Competency' : 'New Competency'}
        open={open}
        width={600}
        okText="Save"
        confirmLoading={creating || updating}
        onOk={handleSave}
        onCancel={() => setOpen(false)}
        forceRender
      >
        <Form form={form} layout="horizontal" style={{ width: '100%' }}>
          <Form.Item
            name="name"
            label="Name"
            rules={[{ required: true, message: 'Please enter a name.' }]}
            {...formItemLayout}
          >
            <Input />
          </Form.Item>
          <Form.Item name="category" label="Category" {...formItemLayout}>
            <Select
              options={KARKUN_COMPETENCY_CATEGORIES.map(value => ({
                value,
                label: KarkunCompetencyCategoryNames[value],
              }))}
            />
          </Form.Item>
          <Form.Item
            name="validityMonths"
            label="Valid For (months)"
            extra="Leave empty if it never expires. New records expire this long after they are achieved."
            {...formItemLayout}
          >
            <InputNumber min={1} max={600} precision={0} style={{ width: 160 }} />
          </Form.Item>
          <Form.Item name="description" label="Description" {...formItemLayout}>
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="isActive" label="Active" valuePropName="checked" {...formItemLayout}>
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default KarkunCompetenciesList;
