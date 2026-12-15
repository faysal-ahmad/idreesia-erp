import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { DeleteOutlined, PlusCircleOutlined, SyncOutlined } from '@ant-design/icons';
import {
  Button,
  Form,
  Input,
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
  SECURITY_INCIDENT_SEVERITIES,
  SecurityIncidentSeverity,
  SecurityIncidentSeverityNames,
} from 'meteor/idreesia-common/constants/security';
import type { AllSecurityIncidentCategoriesQuery } from 'meteor/idreesia-common/types/client-operations';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import { IncidentSeverityTag } from '../../incidents/incident-display';
import {
  ALL_SECURITY_INCIDENT_CATEGORIES,
  CREATE_SECURITY_INCIDENT_CATEGORY,
  REMOVE_SECURITY_INCIDENT_CATEGORY,
  UPDATE_SECURITY_INCIDENT_CATEGORY,
} from '../../incidents/setup-gql';

type CategoryRow = NonNullable<
  NonNullable<AllSecurityIncidentCategoriesQuery['allSecurityIncidentCategories']>[number]
> & { _id: string };

interface FormValues {
  name: string;
  defaultSeverity: string;
  description?: string;
  isActive: boolean;
}

const DEFAULT_PAGE_SIZE = 20;

const formItemLayout = {
  labelCol: { span: 7 },
  wrapperCol: { span: 17 },
};

/** Administration → Incident Categories: the kinds of incident that can be reported. */
const IncidentCategoriesList = () => {
  useBreadcrumbs(['Security', 'Administration', 'Incident Categories']);
  const { containerRef, scrollY } = useListScrollY();
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [form] = Form.useForm<FormValues>();
  const [editing, setEditing] = useState<CategoryRow | null>(null);
  const [open, setOpen] = useState(false);
  const { data, loading, refetch } = useQuery(ALL_SECURITY_INCIDENT_CATEGORIES);
  const options = { refetchQueries: ['allSecurityIncidentCategories'] };
  const [createCategory, { loading: creating }] = useMutation(CREATE_SECURITY_INCIDENT_CATEGORY, options);
  const [updateCategory, { loading: updating }] = useMutation(UPDATE_SECURITY_INCIDENT_CATEGORY, options);
  const [removeCategory] = useMutation(REMOVE_SECURITY_INCIDENT_CATEGORY, options);

  const categories = (data?.allSecurityIncidentCategories ?? []).filter(
    (row): row is CategoryRow => !!row?._id
  );

  const openForm = (record: CategoryRow | null) => {
    setEditing(record);
    form.setFieldsValue({
      name: record?.name ?? '',
      defaultSeverity: record?.defaultSeverity ?? SecurityIncidentSeverity.MEDIUM,
      description: record?.description ?? '',
      isActive: record ? !!record.isActive : true,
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
      defaultSeverity: values.defaultSeverity,
      description: values.description || null,
      isActive: values.isActive,
    };
    try {
      if (editing) {
        await updateCategory({ variables: { _id: editing._id, ...variables } });
        message.success('Category updated', 2);
      } else {
        await createCategory({ variables });
        message.success('Category created', 2);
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

  const totalResults = categories.length;
  const maxPageIndex = Math.max(0, Math.ceil(totalResults / pageSize) - 1);
  const safePageIndex = Math.min(pageIndex, maxPageIndex);
  const pageData = categories.slice(safePageIndex * pageSize, safePageIndex * pageSize + pageSize);

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: CategoryRow) => (
        <Button type="link" style={{ padding: 0, height: 'auto' }} onClick={() => openForm(record)}>
          {text}
        </Button>
      ),
    },
    {
      title: 'Default Severity',
      key: 'defaultSeverity',
      width: 150,
      render: (_t: unknown, record: CategoryRow) => (
        <IncidentSeverityTag value={record.defaultSeverity} />
      ),
    },
    { title: 'Description', dataIndex: 'description', key: 'description' },
    {
      title: 'Incidents',
      dataIndex: 'usedCount',
      key: 'usedCount',
      width: 100,
      align: 'right' as const,
    },
    {
      title: 'Status',
      key: 'isActive',
      width: 110,
      render: (_t: unknown, record: CategoryRow) =>
        record.isActive ? <Tag color="green">Active</Tag> : <Tag>Inactive</Tag>,
    },
    {
      key: 'action',
      width: 60,
      render: (_t: unknown, record: CategoryRow) =>
        record.usedCount || record.systemKey ? null : (
          <div className="list-actions-column">
            <Popconfirm
              title="Are you sure you want to delete this category?"
              onConfirm={() =>
                removeCategory({ variables: { _id: record._id } })
                  .then(() => message.success('Category deleted', 2))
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
        <Button type="primary" icon={<PlusCircleOutlined />} onClick={() => openForm(null)}>
          New Category
        </Button>
      </Space>
      <div className="list-table-header-utilities">
        <Space size={8}>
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
        title={editing ? 'Edit Category' : 'New Category'}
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
          <Form.Item
            name="defaultSeverity"
            label="Default Severity"
            extra="Filled in on a new incident of this category."
            {...formItemLayout}
          >
            <Select
              options={SECURITY_INCIDENT_SEVERITIES.map(value => ({
                value,
                label: SecurityIncidentSeverityNames[value],
              }))}
            />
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

export default IncidentCategoriesList;
