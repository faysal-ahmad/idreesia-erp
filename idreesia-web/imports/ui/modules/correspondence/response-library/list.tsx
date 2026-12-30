import React, { useState } from 'react';
import { type RouteComponentProps } from 'react-router';
import { Link } from 'react-router-dom';
import { useMutation, useQuery } from '@apollo/client/react';
import { DeleteOutlined, PlusCircleOutlined, SyncOutlined } from '@ant-design/icons';
import { Button, Pagination, Popconfirm, Space, Spin, Table, Tag, Tooltip } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import type { CorrespondenceLibraryResponsesQuery } from 'meteor/idreesia-common/types/client-operations';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import useCorrespondenceAccess from '../common/use-correspondence-access';
import SubModuleNames from '../submodule-names';
import { default as paths } from '../submodule-paths';
import { CORRESPONDENCE_LIBRARY_RESPONSES, REMOVE_CORRESPONDENCE_LIBRARY_RESPONSE } from './gql';

type ResponseRow = NonNullable<
  CorrespondenceLibraryResponsesQuery['correspondenceLibraryResponses']
>[number];

const DEFAULT_PAGE_SIZE = 20;

/** Setup → Response Library: responses to start from when responding. */
const ResponseLibraryList = ({ history }: RouteComponentProps) => {
  useBreadcrumbs([ModuleNames.correspondence, 'Setup', SubModuleNames.responseLibrary]);
  const { canManageSetupData } = useCorrespondenceAccess();
  const { containerRef, scrollY } = useListScrollY();
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const { data, loading, refetch } = useQuery(CORRESPONDENCE_LIBRARY_RESPONSES, {
    fetchPolicy: 'cache-and-network',
  });
  const [removeResponse] = useMutation(REMOVE_CORRESPONDENCE_LIBRARY_RESPONSE, {
    refetchQueries: ['correspondenceLibraryResponses'],
  });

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

  const responses = data?.correspondenceLibraryResponses ?? [];
  const totalResults = responses.length;
  const maxPageIndex = Math.max(0, Math.ceil(totalResults / pageSize) - 1);
  const safePageIndex = Math.min(pageIndex, maxPageIndex);
  const pageData = responses.slice(safePageIndex * pageSize, safePageIndex * pageSize + pageSize);

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: ResponseRow) => (
        <Link to={paths.libraryResponsePath(record._id)}>{text}</Link>
      ),
    },
    {
      title: 'Issue Category',
      key: 'issueCategory',
      render: (_t: unknown, record: ResponseRow) => record.issueCategory?.name ?? 'All',
    },
    {
      title: 'Status',
      key: 'isActive',
      width: 110,
      render: (_t: unknown, record: ResponseRow) =>
        record.isActive ? <Tag color="green">Active</Tag> : <Tag>Inactive</Tag>,
    },
    ...(canManageSetupData
      ? [
          {
            key: 'action',
            width: 60,
            render: (_t: unknown, record: ResponseRow) => (
              <div className="list-actions-column">
                <Popconfirm
                  title="Are you sure you want to delete this response?"
                  onConfirm={() =>
                    removeResponse({ variables: { _id: record._id } })
                      .then(() => message.success('Response deleted', 2))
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
          <Button
            type="primary"
            icon={<PlusCircleOutlined />}
            onClick={() => history.push(paths.newLibraryResponsePath)}
          >
            New Response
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
  );
};

export default ResponseLibraryList;
