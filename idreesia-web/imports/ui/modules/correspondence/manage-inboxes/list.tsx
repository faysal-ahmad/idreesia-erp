import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery } from '@apollo/client/react';
import { DeleteOutlined, PlusCircleOutlined, SyncOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Form,
  Input,
  Modal,
  Pagination,
  Popconfirm,
  Select,
  Space,
  Spin,
  Table,
  Tooltip,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import {
  INBOX_STATES,
  ConversationStateNames,
} from 'meteor/idreesia-common/constants/correspondence';
import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import type { ManagedCorrespondenceInboxesQuery } from 'meteor/idreesia-common/types/client-operations';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import { default as paths } from '../submodule-paths';
import { StateTag } from '../conversations/display';
import {
  CREATE_CORRESPONDENCE_INBOX,
  MANAGED_CORRESPONDENCE_INBOXES,
  REMOVE_CORRESPONDENCE_INBOX,
} from './gql';
import { INBOX_LIST_QUERIES } from './inbox-queries';
import { stateOptions } from './state-options';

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
  state: string;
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

  const [removeInbox] = useMutation(REMOVE_CORRESPONDENCE_INBOX, {
    refetchQueries: INBOX_LIST_QUERIES,
  });

  const inboxes = data?.managedCorrespondenceInboxes ?? [];
  const withoutInbox = INBOX_STATES.filter(state => !inboxes.some(inbox => inbox.state === state));

  const handleCreate = async () => {
    let values: NewInboxValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    try {
      await createInbox({
        variables: {
          name: values.name,
          description: values.description || null,
          state: values.state,
        },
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
      title: 'State',
      key: 'state',
      width: 200,
      render: (_text: unknown, record: InboxRow) =>
        record.state ? <StateTag value={record.state} /> : 'None yet: lists nothing',
    },
    {
      key: 'action',
      width: 60,
      render: (_text: unknown, record: InboxRow) => (
        <div className="list-actions-column">
          <Popconfirm
            title="Are you sure you want to delete this inbox?"
            description="Its conversations stay, under Conversations."
            onConfirm={() =>
              removeInbox({ variables: { _id: record._id } })
                .then(() => message.success('Inbox deleted', 2))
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

  return (
    <>
      {withoutInbox.length ? (
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 12 }}
          title={`Without an inbox: ${withoutInbox
            .map(state => ConversationStateNames[state])
            .join(', ')}. Conversations in ${
            withoutInbox.length === 1 ? 'this state' : 'these states'
          } are only listed under Conversations.`}
        />
      ) : null}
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
                  disabled={!withoutInbox.length}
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
            name="state"
            label="State"
            extra="The inbox lists the conversations in this state."
            rules={[{ required: true, message: 'Please pick a state.' }]}
            {...formItemLayout}
          >
            <Select options={stateOptions(inboxes)} />
          </Form.Item>
          <Form.Item
            name="description"
            label="Description"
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
