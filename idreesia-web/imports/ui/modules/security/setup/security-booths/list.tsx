import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery } from '@apollo/client/react';
import { DeleteOutlined, PlusCircleOutlined, SyncOutlined } from '@ant-design/icons';
import {
  Button,
  Form,
  Modal,
  Pagination,
  Popconfirm,
  Space,
  Spin,
  Table,
  Tooltip,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';
import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import {
  SecurityBoothTypeNames,
  type SecurityBoothTypeValue,
} from 'meteor/idreesia-common/constants/security';
import type { AllSecurityBoothsQuery } from 'meteor/idreesia-common/types/client-operations';
import { SecuritySubModulePaths as paths } from '/imports/ui/modules/security';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import NewForm, { type NewSecurityBoothFormValues } from './new-form';
import { ALL_SECURITY_BOOTHS, CREATE_SECURITY_BOOTH, REMOVE_SECURITY_BOOTH } from './gql';

const DEFAULT_PAGE_SIZE = 20;

type BoothRow = NonNullable<NonNullable<AllSecurityBoothsQuery['allSecurityBooths']>[number]>;

// Administration > Security Booths: the booths, each issuing one kind of card - night stay,
// baggage or parking. Every booth gets its own registration link in the sidebar.
const List = () => {
  useBreadcrumbs(['Security', 'Security Booths']);

  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [showNewFormModal, setShowNewFormModal] = useState(false);
  const [newForm] = Form.useForm<NewSecurityBoothFormValues>();
  const { containerRef, scrollY } = useListScrollY();

  const { data, loading, refetch } = useQuery(ALL_SECURITY_BOOTHS);
  const booths = (data?.allSecurityBooths ?? []).filter(
    (row): row is BoothRow => row != null && row._id != null
  );

  const [createSecurityBooth, { loading: creating }] = useMutation(CREATE_SECURITY_BOOTH, {
    refetchQueries: ['allSecurityBooths'],
  });
  const [removeSecurityBooth] = useMutation(REMOVE_SECURITY_BOOTH, {
    refetchQueries: ['allSecurityBooths'],
  });

  const handleNewClicked = () => {
    newForm.resetFields();
    setShowNewFormModal(true);
  };

  const handleCloseNewForm = () => {
    setShowNewFormModal(false);
    newForm.resetFields();
  };

  const handleCreateBooth = () =>
    newForm
      .validateFields()
      .then(values =>
        createSecurityBooth({
          variables: { name: values.name, code: values.code, boothType: values.boothType },
        })
      )
      .then(() => {
        message.success('Booth created', 2);
        handleCloseNewForm();
      })
      .catch((error: Error) => {
        if (error?.message) {
          message.error(error.message, 5);
        }
      });

  const handleDeleteClicked = (record: BoothRow) => {
    removeSecurityBooth({ variables: { _id: record._id! } })
      .then(() => message.success('Booth deleted', 2))
      .catch((error: Error) => {
        message.error(error.message, 5);
      });
  };

  const handleRefresh = () => {
    refetch().then(() => {
      message.success('Data Reloaded', 2);
    });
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

  const totalResults = booths.length;
  const maxPageIndex = Math.max(0, Math.ceil(totalResults / pageSize) - 1);
  const safePageIndex = Math.min(pageIndex, maxPageIndex);
  const pageData = booths.slice(safePageIndex * pageSize, safePageIndex * pageSize + pageSize);

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: BoothRow) => (
        <Link to={paths.securityBoothsEditFormPath(record._id!)}>{text}</Link>
      ),
    },
    {
      title: 'Code',
      dataIndex: 'code',
      key: 'code',
    },
    {
      title: 'Issues',
      dataIndex: 'boothType',
      key: 'boothType',
      render: (boothType: string) =>
        SecurityBoothTypeNames[boothType as SecurityBoothTypeValue] ?? boothType,
    },
    {
      key: 'action',
      width: 72,
      render: (_text: unknown, record: BoothRow) => (
        <div className="list-actions-column">
          <Popconfirm
            title="Are you sure you want to delete this booth?"
            description="Its link is removed from the sidebar."
            onConfirm={() => handleDeleteClicked(record)}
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
          title={() => (
            <div className="list-table-header">
              <Space size={12}>
                <Button type="primary" icon={<PlusCircleOutlined />} onClick={handleNewClicked}>
                  New Booth
                </Button>
              </Space>
              <div className="list-table-header-utilities">
                <Space size={8}>
                  <Button icon={<SyncOutlined />} onClick={handleRefresh} title="Reload Data" />
                </Space>
              </div>
            </div>
          )}
          footer={() => (
            <Pagination
              current={safePageIndex + 1}
              pageSize={pageSize}
              showSizeChanger
              showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} booths`}
              onChange={onPaginationChange}
              onShowSizeChange={onPaginationChange}
              total={totalResults}
            />
          )}
        />
      </div>

      <Modal
        title="New Booth"
        open={showNewFormModal}
        width={560}
        okText="Save"
        confirmLoading={creating}
        onOk={handleCreateBooth}
        onCancel={handleCloseNewForm}
        destroyOnHidden
      >
        <NewForm form={newForm} />
      </Modal>
    </>
  );
};

export default List;
