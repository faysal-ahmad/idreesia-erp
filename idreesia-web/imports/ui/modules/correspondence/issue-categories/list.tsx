import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery } from '@apollo/client/react';
import { DeleteOutlined, PlusCircleOutlined, SyncOutlined } from '@ant-design/icons';
import {
  Button,
  Form,
  Input,
  Modal,
  Pagination,
  Popconfirm,
  Space,
  Spin,
  Switch,
  Table,
  Tag,
  Tooltip,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import type { ManagedCorrespondenceIssueCategoriesQuery } from 'meteor/idreesia-common/types/client-operations';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import useCorrespondenceAccess from '../common/use-correspondence-access';
import { default as paths } from '../submodule-paths';
import {
  MANAGED_CORRESPONDENCE_ISSUE_CATEGORIES,
  CREATE_CORRESPONDENCE_ISSUE_CATEGORY,
  REMOVE_CORRESPONDENCE_ISSUE_CATEGORY,
} from './gql';
import ProfileQuestionnairesFields, {
  profileQuestionnairesOf,
  type ProfileQuestionnairesValues,
} from './profile-questionnaires-fields';
import QuestionnairesInput from './questionnaires-input';

type CategoryRow = NonNullable<
  NonNullable<ManagedCorrespondenceIssueCategoriesQuery['managedCorrespondenceIssueCategories']>[number]
> & { _id: string };

interface FormValues extends ProfileQuestionnairesValues {
  name: string;
  description?: string;
  isActive: boolean;
  questionnaireIds: string[];
}

const DEFAULT_PAGE_SIZE = 20;

const formItemLayout = {
  labelCol: { span: 7 },
  wrapperCol: { span: 17 },
};

/** Setup → Issue Categories: what a conversation can be about. */
const IssueCategoriesList = () => {
  useBreadcrumbs([ModuleNames.correspondence, 'Setup', 'Issue Categories']);
  const { canManageSetupData } = useCorrespondenceAccess();
  const { containerRef, scrollY } = useListScrollY();
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [form] = Form.useForm<FormValues>();
  const [open, setOpen] = useState(false);
  const { data, loading, refetch } = useQuery(MANAGED_CORRESPONDENCE_ISSUE_CATEGORIES, {
    fetchPolicy: 'cache-and-network',
  });
  const options = {
    refetchQueries: [
      'managedCorrespondenceIssueCategories',
      'correspondenceIssueCategories',
      'correspondenceQuestionnaires',
    ],
  };
  const [createCategory, { loading: creating }] = useMutation(CREATE_CORRESPONDENCE_ISSUE_CATEGORY, options);
  const [removeCategory] = useMutation(REMOVE_CORRESPONDENCE_ISSUE_CATEGORY, options);

  const categories = (data?.managedCorrespondenceIssueCategories ?? []).filter(
    (row): row is CategoryRow => !!row?._id
  );

  const openForm = () => {
    form.resetFields();
    form.setFieldsValue({ name: '', description: '', isActive: true, questionnaireIds: [] });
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
      description: values.description || null,
      isActive: values.isActive,
      questionnaireIds: values.questionnaireIds,
      ...profileQuestionnairesOf(values),
    };
    try {
      await createCategory({ variables });
      message.success('Category created', 2);
      setOpen(false);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  const onPaginationChange = (page: number, nextPageSize?: number) => {
    setPageIndex(page - 1);
    if (nextPageSize != null) setPageSize(nextPageSize);
  };

  if (loading && !data) {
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
        <Link to={paths.issueCategoryPath(record._id)}>{text}</Link>
      ),
    },
    { title: 'Description', dataIndex: 'description', key: 'description' },
    {
      title: 'Questionnaires',
      key: 'questionnaires',
      render: (_t: unknown, record: CategoryRow) =>
        (record.questionnaires ?? []).map(item => item.name).join(', '),
    },
    {
      title: 'Status',
      key: 'isActive',
      width: 110,
      render: (_t: unknown, record: CategoryRow) =>
        record.isActive ? <Tag color="green">Active</Tag> : <Tag>Inactive</Tag>,
    },
    ...(canManageSetupData
      ? [
          {
            key: 'action',
            width: 60,
            render: (_t: unknown, record: CategoryRow) => (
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
        ]
      : []),
  ];

  const getTableHeader = () => (
    <div className="list-table-header">
      <Space size={12}>
        {canManageSetupData ? (
          <Button type="primary" icon={<PlusCircleOutlined />} onClick={openForm}>
            New Category
          </Button>
        ) : null}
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
        title="New Category"
        open={open}
        width={600}
        okText="Save"
        confirmLoading={creating}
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
          <Form.Item name="description" label="Description" {...formItemLayout}>
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item
            name="isActive"
            label="Active"
            valuePropName="checked"
            {...formItemLayout}
          >
            <Switch />
          </Form.Item>
          <Form.Item name="questionnaireIds" label="Issue Questionnaires" {...formItemLayout}>
            <QuestionnairesInput />
          </Form.Item>
          <ProfileQuestionnairesFields layout={formItemLayout} />
        </Form>
      </Modal>
    </>
  );
};

export default IssueCategoriesList;
