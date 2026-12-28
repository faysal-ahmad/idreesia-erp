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
import type { CorrespondenceQuestionnairesQuery } from 'meteor/idreesia-common/types/client-operations';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import useCorrespondenceAccess from '../common/use-correspondence-access';
import { default as paths } from '../submodule-paths';
import {
  CORRESPONDENCE_QUESTIONNAIRES,
  CREATE_CORRESPONDENCE_QUESTIONNAIRE,
  QUESTIONNAIRE_QUERIES,
  REMOVE_CORRESPONDENCE_QUESTIONNAIRE,
} from './gql';

type QuestionnaireRow = NonNullable<
  CorrespondenceQuestionnairesQuery['correspondenceQuestionnaires']
>[number];

interface FormValues {
  name: string;
  description?: string;
  isActive: boolean;
}

const DEFAULT_PAGE_SIZE = 20;

const formItemLayout = {
  labelCol: { span: 7 },
  wrapperCol: { span: 17 },
};

/** Setup → Questionnaires: questions to ask, shared by issue questionnaires. */
const QuestionnairesList = () => {
  useBreadcrumbs([ModuleNames.correspondence, 'Setup', 'Questionnaires']);
  const { canManageSetupData } = useCorrespondenceAccess();
  const { containerRef, scrollY } = useListScrollY();
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [form] = Form.useForm<FormValues>();
  const [open, setOpen] = useState(false);
  const { data, loading, refetch } = useQuery(CORRESPONDENCE_QUESTIONNAIRES, {
    fetchPolicy: 'cache-and-network',
  });
  const options = { refetchQueries: QUESTIONNAIRE_QUERIES };
  const [createQuestionnaire, { loading: creating }] = useMutation(CREATE_CORRESPONDENCE_QUESTIONNAIRE, options);
  const [removeQuestionnaire] = useMutation(REMOVE_CORRESPONDENCE_QUESTIONNAIRE, options);

  const questionnaires = data?.correspondenceQuestionnaires ?? [];

  const openForm = () => {
    form.setFieldsValue({ name: '', description: '', isActive: true });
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
    };
    try {
      await createQuestionnaire({ variables });
      message.success('Questionnaire created', 2);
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

  const totalResults = questionnaires.length;
  const maxPageIndex = Math.max(0, Math.ceil(totalResults / pageSize) - 1);
  const safePageIndex = Math.min(pageIndex, maxPageIndex);
  const pageData = questionnaires.slice(safePageIndex * pageSize, safePageIndex * pageSize + pageSize);

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: QuestionnaireRow) => (
        <Link to={paths.questionnairePath(record._id)}>{text}</Link>
      ),
    },
    { title: 'Description', dataIndex: 'description', key: 'description' },
    {
      title: 'Questions',
      key: 'questions',
      width: 190,
      render: (_t: unknown, record: QuestionnaireRow) => (
        <Space size={8}>
          <span>{record.activeQuestions.length || 'None'}</span>
          {record.hasDraftChanges ? <Tag color="gold">Draft changes</Tag> : null}
        </Space>
      ),
    },
    {
      title: 'Issue Categories',
      key: 'issueCategories',
      render: (_t: unknown, record: QuestionnaireRow) => (record.issueCategoryNames ?? []).join(', '),
    },
    {
      title: 'Status',
      key: 'isActive',
      width: 110,
      render: (_t: unknown, record: QuestionnaireRow) =>
        record.isActive ? <Tag color="green">Active</Tag> : <Tag>Inactive</Tag>,
    },
    ...(canManageSetupData
      ? [
          {
            key: 'action',
            width: 60,
            render: (_t: unknown, record: QuestionnaireRow) => (
                <div className="list-actions-column">
                  <Popconfirm
                    title="Are you sure you want to delete this questionnaire?"
                    onConfirm={() =>
                      removeQuestionnaire({ variables: { _id: record._id } })
                        .then(() => message.success('Questionnaire deleted', 2))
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
            New Questionnaire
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
        title="New Questionnaire"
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
        </Form>
      </Modal>
    </>
  );
};

export default QuestionnairesList;
