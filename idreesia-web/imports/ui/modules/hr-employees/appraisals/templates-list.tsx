import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import {
  DeleteOutlined,
  PlusCircleOutlined,
  PlusOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import {
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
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
  APPRAISAL_TYPES,
  AppraisalType,
  AppraisalTypeNames,
  DEFAULT_APPRAISAL_RATING_LABELS,
  type AppraisalTypeValue,
} from 'meteor/idreesia-common/constants/hr/qms';
import type { AllAppraisalTemplatesQuery } from 'meteor/idreesia-common/types/client-operations';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import {
  ALL_APPRAISAL_TEMPLATES,
  CREATE_APPRAISAL_TEMPLATE,
  REMOVE_APPRAISAL_TEMPLATE,
  UPDATE_APPRAISAL_TEMPLATE,
} from './gql';

type TemplateRow = NonNullable<
  NonNullable<AllAppraisalTemplatesQuery['allAppraisalTemplates']>[number]
> & { _id: string };

interface CriterionValues {
  _id?: string;
  title?: string;
  description?: string;
  weight?: number | null;
}

interface FormValues {
  name: string;
  type: string;
  ratingLabels: string[];
  criteria?: CriterionValues[];
  isActive: boolean;
}

const formItemLayout = {
  labelCol: { span: 5 },
  wrapperCol: { span: 19 },
};

/** Setup → Appraisal Templates: what appraisals rate employees on. */
const AppraisalTemplatesList = () => {
  useBreadcrumbs(['HR - Employees', 'Setup', 'Appraisal Templates']);
  const { containerRef, scrollY } = useListScrollY();
  const [form] = Form.useForm<FormValues>();
  const [editing, setEditing] = useState<TemplateRow | null>(null);
  const [open, setOpen] = useState(false);
  const { data, loading, refetch } = useQuery(ALL_APPRAISAL_TEMPLATES);
  const options = { refetchQueries: ['allAppraisalTemplates'] };
  const [createTemplate, { loading: creating }] = useMutation(CREATE_APPRAISAL_TEMPLATE, options);
  const [updateTemplate, { loading: updating }] = useMutation(UPDATE_APPRAISAL_TEMPLATE, options);
  const [removeTemplate] = useMutation(REMOVE_APPRAISAL_TEMPLATE, options);

  const templates = (data?.allAppraisalTemplates ?? []).filter(
    (row): row is TemplateRow => !!row?._id
  );

  const handleNew = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({
      name: '',
      type: AppraisalType.ANNUAL,
      ratingLabels: [...DEFAULT_APPRAISAL_RATING_LABELS],
      criteria: [{ title: '' }],
      isActive: true,
    });
    setOpen(true);
  };

  const handleEdit = (record: TemplateRow) => {
    setEditing(record);
    form.resetFields();
    form.setFieldsValue({
      name: record.name ?? '',
      type: record.type ?? AppraisalType.ANNUAL,
      ratingLabels: (record.ratingLabels ?? DEFAULT_APPRAISAL_RATING_LABELS).map(
        label => label ?? ''
      ),
      criteria: (record.criteria ?? []).map(criterion => ({
        _id: criterion?._id ?? undefined,
        title: criterion?.title ?? '',
        description: criterion?.description ?? undefined,
        weight: criterion?.weight ?? null,
      })),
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
      type: values.type,
      ratingLabels: values.ratingLabels,
      criteria: (values.criteria ?? []).map(criterion => ({
        _id: criterion._id ?? null,
        title: criterion.title ?? '',
        description: criterion.description || null,
        weight: criterion.weight ?? null,
      })),
      isActive: values.isActive,
    };
    try {
      if (editing) {
        await updateTemplate({ variables: { _id: editing._id, ...variables } });
        message.success('Template updated', 2);
      } else {
        await createTemplate({ variables });
        message.success('Template created', 2);
      }
      setOpen(false);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: TemplateRow) => (
        <Button type="link" style={{ padding: 0, height: 'auto' }} onClick={() => handleEdit(record)}>
          {text}
        </Button>
      ),
    },
    {
      title: 'Type',
      key: 'type',
      width: 130,
      render: (_t: unknown, record: TemplateRow) =>
        AppraisalTypeNames[record.type as AppraisalTypeValue] ?? record.type,
    },
    {
      title: 'Criteria',
      key: 'criteria',
      width: 90,
      render: (_t: unknown, record: TemplateRow) => (record.criteria ?? []).length,
    },
    {
      title: 'Used',
      dataIndex: 'usedCount',
      key: 'usedCount',
      width: 80,
    },
    {
      title: 'Status',
      key: 'isActive',
      width: 110,
      render: (_t: unknown, record: TemplateRow) =>
        record.isActive ? <Tag color="green">Active</Tag> : <Tag>Inactive</Tag>,
    },
    {
      key: 'action',
      width: 60,
      render: (_t: unknown, record: TemplateRow) =>
        record.usedCount ? null : (
          <div className="list-actions-column">
            <Popconfirm
              title="Are you sure you want to delete this template?"
              onConfirm={() =>
                removeTemplate({ variables: { _id: record._id } })
                  .then(() => message.success('Template deleted', 2))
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
          New Template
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
          dataSource={templates}
          columns={columns}
          title={getTableHeader}
          bordered
          size="middle"
          tableLayout="fixed"
          pagination={false}
          scroll={{ y: scrollY }}
        />
      </div>
      <Modal
        title={editing ? 'Edit Appraisal Template' : 'New Appraisal Template'}
        open={open}
        width={860}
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
          <Form.Item name="type" label="Type" {...formItemLayout}>
            <Select
              options={APPRAISAL_TYPES.map(value => ({ value, label: AppraisalTypeNames[value] }))}
            />
          </Form.Item>
          <Form.Item
            label="Rating Labels"
            extra="What each rating from 1 to 5 means."
            {...formItemLayout}
          >
            <Form.List name="ratingLabels">
              {fields => (
                <>
                  {fields.map((field, index) => (
                    <Form.Item
                      key={field.key}
                      name={field.name}
                      rules={[{ required: true, message: 'Please enter a label.' }]}
                      style={{ marginBottom: 8 }}
                    >
                      <Input addonBefore={index + 1} style={{ width: 320 }} />
                    </Form.Item>
                  ))}
                </>
              )}
            </Form.List>
          </Form.Item>
          <Form.Item
            label="Criteria"
            extra="A weight counts the criterion that many times in the overall rating; empty means 1."
            {...formItemLayout}
          >
            <Form.List name="criteria">
              {(fields, { add, remove }) => (
                <>
                  {fields.map(field => (
                    <Space key={field.key} align="baseline" style={{ display: 'flex' }}>
                      <Form.Item name={[field.name, '_id']} hidden>
                        <Input />
                      </Form.Item>
                      <Form.Item
                        name={[field.name, 'title']}
                        rules={[{ required: true, message: 'Please name the criterion.' }]}
                        style={{ width: 220 }}
                      >
                        <Input placeholder="e.g. Quality of work" />
                      </Form.Item>
                      <Form.Item name={[field.name, 'description']} style={{ width: 300 }}>
                        <Input placeholder="What it means (optional)" />
                      </Form.Item>
                      <Form.Item name={[field.name, 'weight']} style={{ width: 90 }}>
                        <InputNumber min={0.1} max={100} placeholder="Weight" style={{ width: '100%' }} />
                      </Form.Item>
                      <DeleteOutlined
                        className="list-actions-icon"
                        title="Remove"
                        onClick={() => remove(field.name)}
                      />
                    </Space>
                  ))}
                  <Button type="dashed" icon={<PlusOutlined />} onClick={() => add({ title: '' })}>
                    Add Criterion
                  </Button>
                </>
              )}
            </Form.List>
          </Form.Item>
          <Form.Item
            name="isActive"
            label="Active"
            valuePropName="checked"
            extra="Only active templates can be used for new appraisals. Existing appraisals keep their own copy."
            {...formItemLayout}
          >
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default AppraisalTemplatesList;
