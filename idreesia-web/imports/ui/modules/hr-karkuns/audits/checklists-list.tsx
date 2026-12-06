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
import {
  KARKUN_AUDIT_AUTO_CHECKS,
  KarkunAuditAutoCheckNames,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import type { AllHrKarkunAuditChecklistsQuery } from 'meteor/idreesia-common/types/client-operations';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import {
  ALL_HR_KARKUN_AUDIT_CHECKLISTS,
  CREATE_HR_KARKUN_AUDIT_CHECKLIST,
  REMOVE_HR_KARKUN_AUDIT_CHECKLIST,
  UPDATE_HR_KARKUN_AUDIT_CHECKLIST,
} from './gql';

type ChecklistRow = NonNullable<
  NonNullable<AllHrKarkunAuditChecklistsQuery['allHrKarkunAuditChecklists']>[number]
> & { _id: string };

interface ItemValues {
  _id?: string;
  title?: string;
  guidance?: string;
  autoCheck?: string | null;
}

interface FormValues {
  name: string;
  items?: ItemValues[];
  isActive: boolean;
}

const formItemLayout = {
  labelCol: { span: 4 },
  wrapperCol: { span: 20 },
};

/** Setup → Audit Checklists: what a duty readiness audit looks at. */
const KarkunAuditChecklistsList = () => {
  useBreadcrumbs(['HR - Karkuns', 'Setup', 'Audit Checklists']);
  const { containerRef, scrollY } = useListScrollY();
  const [form] = Form.useForm<FormValues>();
  const [editing, setEditing] = useState<ChecklistRow | null>(null);
  const [open, setOpen] = useState(false);
  const { data, loading, refetch } = useQuery(ALL_HR_KARKUN_AUDIT_CHECKLISTS);
  const options = { refetchQueries: ['allHrKarkunAuditChecklists'] };
  const [createChecklist, { loading: creating }] = useMutation(
    CREATE_HR_KARKUN_AUDIT_CHECKLIST,
    options
  );
  const [updateChecklist, { loading: updating }] = useMutation(
    UPDATE_HR_KARKUN_AUDIT_CHECKLIST,
    options
  );
  const [removeChecklist] = useMutation(REMOVE_HR_KARKUN_AUDIT_CHECKLIST, options);

  const checklists = (data?.allHrKarkunAuditChecklists ?? []).filter(
    (row): row is ChecklistRow => !!row?._id
  );

  const handleNew = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ name: '', items: [{ title: '' }], isActive: true });
    setOpen(true);
  };

  const handleEdit = (record: ChecklistRow) => {
    setEditing(record);
    form.resetFields();
    form.setFieldsValue({
      name: record.name ?? '',
      items: (record.items ?? []).map(item => ({
        _id: item?._id ?? undefined,
        title: item?.title ?? '',
        guidance: item?.guidance ?? undefined,
        autoCheck: item?.autoCheck ?? undefined,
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
      items: (values.items ?? []).map(item => ({
        _id: item._id ?? null,
        title: item.title ?? '',
        guidance: item.guidance || null,
        autoCheck: item.autoCheck || null,
      })),
      isActive: values.isActive,
    };
    try {
      if (editing) {
        await updateChecklist({ variables: { _id: editing._id, ...variables } });
        message.success('Checklist updated', 2);
      } else {
        await createChecklist({ variables });
        message.success('Checklist created', 2);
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
      render: (text: string, record: ChecklistRow) => (
        <Button type="link" style={{ padding: 0, height: 'auto' }} onClick={() => handleEdit(record)}>
          {text}
        </Button>
      ),
    },
    {
      title: 'Items',
      key: 'items',
      width: 90,
      render: (_t: unknown, record: ChecklistRow) => (record.items ?? []).length,
    },
    {
      title: 'Automatic',
      key: 'automatic',
      width: 100,
      render: (_t: unknown, record: ChecklistRow) =>
        (record.items ?? []).filter(item => item?.autoCheck).length,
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
      render: (_t: unknown, record: ChecklistRow) =>
        record.isActive ? <Tag color="green">Active</Tag> : <Tag>Inactive</Tag>,
    },
    {
      key: 'action',
      width: 60,
      render: (_t: unknown, record: ChecklistRow) =>
        record.usedCount ? null : (
          <div className="list-actions-column">
            <Popconfirm
              title="Are you sure you want to delete this checklist?"
              onConfirm={() =>
                removeChecklist({ variables: { _id: record._id } })
                  .then(() => message.success('Checklist deleted', 2))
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
          New Checklist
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
          dataSource={checklists}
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
        title={editing ? 'Edit Audit Checklist' : 'New Audit Checklist'}
        open={open}
        width={960}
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
            label="Items"
            extra="An item with an automatic check is filled in by the ERP from the quality and duty records when the auditor runs the checks."
            {...formItemLayout}
          >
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
                        rules={[{ required: true, message: 'Please name the item.' }]}
                        style={{ width: 240 }}
                      >
                        <Input placeholder="e.g. Every karkun on duty wears a badge" />
                      </Form.Item>
                      <Form.Item name={[field.name, 'guidance']} style={{ width: 260 }}>
                        <Input placeholder="How to check it (optional)" />
                      </Form.Item>
                      <Form.Item name={[field.name, 'autoCheck']} style={{ width: 240 }}>
                        <Select
                          allowClear
                          placeholder="Checked by the auditor"
                          options={KARKUN_AUDIT_AUTO_CHECKS.map(value => ({
                            value,
                            label: KarkunAuditAutoCheckNames[value],
                          }))}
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
          <Form.Item
            name="isActive"
            label="Active"
            valuePropName="checked"
            extra="Only active checklists can be used for new audits. Existing audits keep their own copy."
            {...formItemLayout}
          >
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default KarkunAuditChecklistsList;
