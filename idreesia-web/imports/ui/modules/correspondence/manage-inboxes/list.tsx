import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery } from '@apollo/client/react';
import { PlusCircleOutlined, SyncOutlined } from '@ant-design/icons';
import { Button, Form, Input, Modal, Pagination, Space, Spin, Table, Tag } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import type { ManagedCorrespondenceInboxesQuery } from 'meteor/idreesia-common/types/client-operations';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import { default as paths } from '../submodule-paths';
import { CREATE_CORRESPONDENCE_INBOX, MANAGED_CORRESPONDENCE_INBOXES } from './gql';
import { INBOX_LIST_QUERIES } from './inbox-queries';

const DEFAULT_PAGE_SIZE = 20;

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

type InboxRow = NonNullable<
  ManagedCorrespondenceInboxesQuery['managedCorrespondenceInboxes']
>[number];

interface NewInboxValues {
  name: string;
  description?: string;
}

/** Administration → Manage Inboxes: every inbox, with a new one created in a modal. */
const InboxesList = () => {
  useBreadcrumbs([ModuleNames.correspondence, 'Administration', 'Manage Inboxes']);
  const { containerRef, scrollY } = useListScrollY();
  const [form] = Form.useForm<NewInboxValues>();
  const [showNewForm, setShowNewForm] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const { data, loading, refetch } = useQuery(MANAGED_CORRESPONDENCE_INBOXES, {
    fetchPolicy: 'cache-and-network',
  });
  const [createInbox, { loading: creating }] = useMutation(CREATE_CORRESPONDENCE_INBOX, {
    refetchQueries: INBOX_LIST_QUERIES,
  });

  const inboxes = data?.managedCorrespondenceInboxes ?? [];

  const handleCreate = async () => {
    let values: NewInboxValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    try {
      await createInbox({
        variables: { name: values.name, description: values.description || null, isActive: true },
      });
      message.success('Inbox created', 2);
      setShowNewForm(false);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  if (loading && !data) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  const maxPageIndex = Math.max(0, Math.ceil(inboxes.length / pageSize) - 1);
  const safePageIndex = Math.min(pageIndex, maxPageIndex);
  const pageData = inboxes.slice(safePageIndex * pageSize, (safePageIndex + 1) * pageSize);

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: '30%',
      render: (text: string, record: InboxRow) => (
        <Link to={paths.manageInboxPath(record._id)}>{text}</Link>
      ),
    },
    { title: 'Description', dataIndex: 'description', key: 'description' },
    {
      title: 'Status',
      key: 'isActive',
      width: 110,
      render: (_text: unknown, record: InboxRow) =>
        record.isActive ? <Tag color="green">Active</Tag> : <Tag>Inactive</Tag>,
    },
  ];

  return (
    <>
      <div className="list-container" ref={containerRef}>
        <Table
          className="list-table"
          rowKey="_id"
          dataSource={pageData}
          columns={columns}
          bordered
          size="middle"
          tableLayout="fixed"
          pagination={false}
          scroll={{ y: scrollY }}
          locale={{ emptyText: 'No inboxes yet' }}
          title={() => (
            <div className="list-table-header">
              <Space size={12}>
                <Button
                  type="primary"
                  icon={<PlusCircleOutlined />}
                  onClick={() => {
                    form.resetFields();
                    setShowNewForm(true);
                  }}
                >
                  New Inbox
                </Button>
              </Space>
              <div className="list-table-header-utilities">
                <Space size={8}>
                  <Button
                    icon={<SyncOutlined />}
                    title="Reload Data"
                    onClick={() => refetch().then(() => message.success('Data Reloaded', 2))}
                  />
                </Space>
              </div>
            </div>
          )}
          footer={() => (
            <Pagination
              current={safePageIndex + 1}
              pageSize={pageSize}
              showSizeChanger
              showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
              onChange={(page, size) => {
                setPageIndex(page - 1);
                setPageSize(size);
              }}
              total={inboxes.length}
            />
          )}
        />
      </div>

      <Modal
        title="New Inbox"
        open={showNewForm}
        width={560}
        okText="Save"
        confirmLoading={creating}
        onOk={handleCreate}
        onCancel={() => setShowNewForm(false)}
        forceRender
      >
        <Form form={form} layout="horizontal" style={{ width: '100%', maxWidth: '100%' }}>
          <Form.Item
            name="name"
            label="Name"
            rules={[{ required: true, message: 'Please input a name for the inbox.' }]}
            {...formItemLayout}
          >
            <Input maxLength={255} />
          </Form.Item>
          <Form.Item
            name="description"
            label="Description"
            extra="Shown when a conversation is forwarded, to help pick the right inbox."
            {...formItemLayout}
          >
            <Input.TextArea rows={3} maxLength={1000} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default InboxesList;
