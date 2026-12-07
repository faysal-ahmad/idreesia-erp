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
import type { AllInductionTemplatesQuery } from 'meteor/idreesia-common/types/client-operations';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import { useAllJobs } from '../common/hooks';
import { ALL_HR_DOCUMENTS } from '../documents/gql';
import { ALL_TRAINING_COURSES } from '../training/gql';
import {
  ALL_INDUCTION_TEMPLATES,
  CREATE_INDUCTION_TEMPLATE,
  REMOVE_INDUCTION_TEMPLATE,
  UPDATE_INDUCTION_TEMPLATE,
} from './gql';

type TemplateRow = NonNullable<
  NonNullable<AllInductionTemplatesQuery['allInductionTemplates']>[number]
> & { _id: string };

interface ItemValues {
  _id?: string;
  title?: string;
  // 'document:<id>' or 'course:<id>'
  link?: string;
}

interface FormValues {
  name: string;
  jobIds?: string[];
  items?: ItemValues[];
  isActive: boolean;
}

const formItemLayout = {
  labelCol: { span: 5 },
  wrapperCol: { span: 19 },
};

/** Setup → Induction Templates: the checklists new employees go through. */
const InductionTemplatesList = () => {
  useBreadcrumbs(['HR - Employees', 'Setup', 'Induction Templates']);
  const { containerRef, scrollY } = useListScrollY();
  const [form] = Form.useForm<FormValues>();
  const [editing, setEditing] = useState<TemplateRow | null>(null);
  const [open, setOpen] = useState(false);
  const { allJobs } = useAllJobs();
  const { data, loading, refetch } = useQuery(ALL_INDUCTION_TEMPLATES);
  const { data: documentsData } = useQuery(ALL_HR_DOCUMENTS);
  const { data: coursesData } = useQuery(ALL_TRAINING_COURSES);
  const options = { refetchQueries: ['allInductionTemplates'] };
  const [createTemplate, { loading: creating }] = useMutation(CREATE_INDUCTION_TEMPLATE, options);
  const [updateTemplate, { loading: updating }] = useMutation(UPDATE_INDUCTION_TEMPLATE, options);
  const [removeTemplate] = useMutation(REMOVE_INDUCTION_TEMPLATE, options);

  const templates = (data?.allInductionTemplates ?? []).filter(
    (row): row is TemplateRow => !!row?._id
  );
  const linkOptions = [
    {
      label: 'Documents to acknowledge',
      options: (documentsData?.allHrDocuments ?? [])
        .filter(document => document?._id)
        .map(document => ({
          value: `document:${document?._id}`,
          label: `${document?.documentNo} · ${document?.title}`,
        })),
    },
    {
      label: 'Courses to attend',
      options: (coursesData?.allTrainingCourses ?? [])
        .filter(course => course?._id && course.isActive)
        .map(course => ({ value: `course:${course?._id}`, label: course?.title })),
    },
  ];

  const handleNew = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ name: '', jobIds: [], items: [{ title: '' }], isActive: true });
    setOpen(true);
  };

  const handleEdit = (record: TemplateRow) => {
    setEditing(record);
    form.resetFields();
    form.setFieldsValue({
      name: record.name ?? '',
      jobIds: (record.jobIds ?? []).filter(Boolean) as string[],
      items: (record.items ?? []).map(item => {
        let link: string | undefined;
        if (item?.documentId) link = `document:${item.documentId}`;
        else if (item?.courseId) link = `course:${item.courseId}`;
        return { _id: item?._id ?? undefined, title: item?.title ?? '', link };
      }),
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
      jobIds: values.jobIds ?? [],
      items: (values.items ?? []).map(item => {
        const [kind, id] = (item.link ?? '').split(':');
        return {
          _id: item._id ?? null,
          title: item.title ?? '',
          documentId: kind === 'document' ? id : null,
          courseId: kind === 'course' ? id : null,
        };
      }),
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
      width: 240,
      render: (text: string, record: TemplateRow) => (
        <Button type="link" style={{ padding: 0, height: 'auto' }} onClick={() => handleEdit(record)}>
          {text}
        </Button>
      ),
    },
    {
      title: 'Jobs',
      key: 'jobs',
      render: (_t: unknown, record: TemplateRow) =>
        (record.jobs ?? []).length ? (
          <Space size={[4, 4]} wrap>
            {(record.jobs ?? []).map(job => (
              <Tag key={job?._id}>{job?.name}</Tag>
            ))}
          </Space>
        ) : (
          <Tag color="blue">Default for other jobs</Tag>
        ),
    },
    {
      title: 'Items',
      key: 'items',
      width: 80,
      render: (_t: unknown, record: TemplateRow) => (record.items ?? []).length,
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
        title={editing ? 'Edit Induction Template' : 'New Induction Template'}
        open={open}
        width={820}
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
            name="jobIds"
            label="Jobs"
            extra="Leave empty to make this the default, for jobs without a template of their own."
            {...formItemLayout}
          >
            <Select
              mode="multiple"
              allowClear
              optionFilterProp="label"
              options={(allJobs ?? [])
                .filter(job => job?._id)
                .map(job => ({ value: job?._id as string, label: job?.name }))}
            />
          </Form.Item>
          <Form.Item label="Checklist" {...formItemLayout}>
            <Form.List name="items">
              {(fields, { add, remove }) => (
                <>
                  {fields.map(field => (
                    <Space key={field.key} align="baseline" style={{ display: 'flex' }}>
                      <Form.Item name={[field.name, '_id']} hidden>
                        <Input />
                      </Form.Item>
                      <Form.Item
                        name={[field.name, 'title']}
                        rules={[{ required: true, message: 'Please describe the item.' }]}
                        style={{ width: 300 }}
                      >
                        <Input placeholder="e.g. Safety briefing" />
                      </Form.Item>
                      <Form.Item name={[field.name, 'link']} style={{ width: 260 }}>
                        <Select
                          allowClear
                          showSearch
                          optionFilterProp="label"
                          placeholder="Document or course (optional)"
                          options={linkOptions}
                        />
                      </Form.Item>
                      <DeleteOutlined
                        className="list-actions-icon"
                        title="Remove"
                        onClick={() => remove(field.name)}
                      />
                    </Space>
                  ))}
                  <Button type="dashed" icon={<PlusOutlined />} onClick={() => add({ title: '' })}>
                    Add Item
                  </Button>
                </>
              )}
            </Form.List>
          </Form.Item>
          <Form.Item name="isActive" label="Active" valuePropName="checked" {...formItemLayout}>
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default InductionTemplatesList;
