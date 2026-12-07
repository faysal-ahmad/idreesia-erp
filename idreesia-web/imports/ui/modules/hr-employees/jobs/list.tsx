import React, { useEffect, useRef, useState } from 'react';
import dayjs from 'dayjs';
import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import { useMutation } from '@apollo/client/react';
import {
  DeleteOutlined,
  PlusCircleOutlined,
  SyncOutlined,
} from '@ant-design/icons';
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
import type {
  AllJobsQuery,
  CreateJobMutation,
  CreateJobMutationVariables,
  RemoveJobMutation,
  RemoveJobMutationVariables,
  UpdateJobMutation,
  UpdateJobMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';
import { useAllJobs } from '/imports/ui/modules/hr-employees/common/hooks';
import { formatShiftTime } from '/imports/ui/modules/helpers/shifts';

import NewForm, { type NewJobFormValues } from './new-form';
import EmploymentSettingsButton from './employment-settings';
import JobEmployeesPanel from './employees-panel';
import JobRequirementsModal, { type JobRequirementsTarget } from './requirements-modal';

const DEFAULT_PAGE_SIZE = 20;
const TABLE_HEADER_ROW_HEIGHT = 55;
const VIEWPORT_BOTTOM_GAP = 16;

const CREATE_JOB: TypedDocumentNode<
  CreateJobMutation,
  CreateJobMutationVariables
> = gql`
  mutation createJob(
    $name: String!
    $urduName: String
    $description: String
    $startTime: String
    $endTime: String
  ) {
    createJob(
      name: $name
      urduName: $urduName
      description: $description
      startTime: $startTime
      endTime: $endTime
    ) {
      _id
      name
      urduName
      description
      startTime
      endTime
    }
  }
`;

const UPDATE_JOB: TypedDocumentNode<
  UpdateJobMutation,
  UpdateJobMutationVariables
> = gql`
  mutation updateJob(
    $id: String!
    $name: String!
    $urduName: String
    $description: String
    $startTime: String
    $endTime: String
  ) {
    updateJob(
      id: $id
      name: $name
      urduName: $urduName
      description: $description
      startTime: $startTime
      endTime: $endTime
    ) {
      _id
    }
  }
`;

const REMOVE_JOB: TypedDocumentNode<
  RemoveJobMutation,
  RemoveJobMutationVariables
> = gql`
  mutation removeJob($_id: String!) {
    removeJob(_id: $_id)
  }
`;

const toTimeVariable = (value: unknown): string | null => {
  if (value == null || value === '') return null;
  if (dayjs.isDayjs(value)) return value.toISOString();
  if (value instanceof Date) return value.toISOString();
  return String(value);
};

type JobRow = NonNullable<NonNullable<AllJobsQuery['allJobs']>[number]> & {
  _id: string;
  name: string;
};

const List = () => {
  useBreadcrumbs(['HR - Employees', 'Jobs']);

  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollY, setScrollY] = useState(360);
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [showNewFormModal, setShowNewFormModal] = useState(false);
  const [newForm] = Form.useForm<NewJobFormValues>();
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [editForm] = Form.useForm<NewJobFormValues>();
  const [requirementsJob, setRequirementsJob] = useState<JobRequirementsTarget | null>(null);

  const { allJobs, allJobsLoading, refetch } = useAllJobs();
  const jobs = (allJobs ?? []).filter(
    (row): row is JobRow =>
      row != null && row._id != null && row.name != null
  );

  const [createJob, { loading: creating }] = useMutation(CREATE_JOB, {
    refetchQueries: ['allJobs'],
  });
  const [removeJob] = useMutation(REMOVE_JOB, {
    refetchQueries: ['allJobs'],
  });
  const [updateJob, { loading: updating }] = useMutation(UPDATE_JOB, {
    refetchQueries: ['allJobs'],
  });

  const updateScrollY = () => {
    requestAnimationFrame(() => {
      const container = containerRef.current;
      if (!container) return;

      const table = container.querySelector('.list-table');
      if (!table) return;

      const title = table.querySelector('.ant-table-title');
      const footer = table.querySelector('.ant-table-footer');
      const thead = table.querySelector('.ant-table-thead');
      const titleBottom = title
        ? title.getBoundingClientRect().bottom
        : table.getBoundingClientRect().top;
      const theadHeight = thead
        ? Math.ceil((thead as HTMLElement).getBoundingClientRect().height)
        : TABLE_HEADER_ROW_HEIGHT;
      const footerHeight = footer
        ? Math.ceil((footer as HTMLElement).getBoundingClientRect().height)
        : 64;

      const contentEl = container.closest(
        '.ant-layout-content'
      ) as HTMLElement | null;
      let bottomLimit = window.innerHeight;
      if (contentEl) {
        const paddingBottom =
          Number.parseFloat(getComputedStyle(contentEl).paddingBottom) || 0;
        bottomLimit =
          contentEl.getBoundingClientRect().bottom - paddingBottom;
      }

      const nextScrollY = Math.max(
        200,
        Math.floor(
          bottomLimit -
            titleBottom -
            theadHeight -
            footerHeight -
            VIEWPORT_BOTTOM_GAP
        )
      );

      setScrollY(prev =>
        Math.abs(nextScrollY - prev) > 2 ? nextScrollY : prev
      );
    });
  };

  useEffect(() => {
    updateScrollY();
    window.addEventListener('resize', updateScrollY);
    return () => window.removeEventListener('resize', updateScrollY);
  });

  const handleNewClicked = () => {
    newForm.resetFields();
    setShowNewFormModal(true);
  };

  const handleCloseNewForm = () => {
    setShowNewFormModal(false);
    newForm.resetFields();
  };

  const handleCreateJob = () =>
    newForm
      .validateFields()
      .then(values =>
        createJob({
          variables: {
            name: values.name,
            urduName: values.urduName?.trim() || null,
            description: values.description,
            startTime: toTimeVariable(values.startTime),
            endTime: toTimeVariable(values.endTime),
          },
        })
      )
      .then(() => {
        message.success('Job created', 2);
        handleCloseNewForm();
      })
      .catch((error: Error) => {
        if (error?.message) {
          message.error(error.message, 5);
        }
      });

  const handleEditClicked = (record: JobRow) => {
    editForm.setFieldsValue({
      name: record.name,
      urduName: record.urduName ?? undefined,
      description: record.description ?? undefined,
      startTime: record.startTime ? dayjs(record.startTime) : undefined,
      endTime: record.endTime ? dayjs(record.endTime) : undefined,
    });
    setEditingJobId(record._id);
  };

  const handleCloseEditForm = () => {
    setEditingJobId(null);
    editForm.resetFields();
  };

  const handleUpdateJob = () =>
    editForm
      .validateFields()
      .then(values =>
        updateJob({
          variables: {
            id: editingJobId as string,
            name: values.name,
            urduName: values.urduName?.trim() || null,
            description: values.description,
            startTime: toTimeVariable(values.startTime),
            endTime: toTimeVariable(values.endTime),
          },
        })
      )
      .then(() => {
        message.success('Job updated', 2);
        handleCloseEditForm();
      })
      .catch((error: Error) => {
        if (error?.message) {
          message.error(error.message, 5);
        }
      });

  const handleDeleteClicked = (record: JobRow) => {
    removeJob({
      variables: {
        _id: record._id,
      },
    }).catch((error: Error) => {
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

  if (allJobsLoading && !allJobs) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  const totalResults = jobs.length;
  const maxPageIndex = Math.max(0, Math.ceil(totalResults / pageSize) - 1);
  const safePageIndex = Math.min(pageIndex, maxPageIndex);
  const pageData = jobs.slice(
    safePageIndex * pageSize,
    safePageIndex * pageSize + pageSize
  );

  const columns: any[] = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: JobRow) => (
        <Button
          type="link"
          style={{ padding: 0, height: 'auto' }}
          onClick={() => handleEditClicked(record)}
        >
          {text}
        </Button>
      ),
    },
    {
      title: 'Urdu Name',
      dataIndex: 'urduName',
      key: 'urduName',
    },
    {
      title: 'Start Time',
      dataIndex: 'startTime',
      key: 'startTime',
      width: 120,
      render: (value: string | null | undefined) => formatShiftTime(value),
    },
    {
      title: 'End Time',
      dataIndex: 'endTime',
      key: 'endTime',
      width: 120,
      render: (value: string | null | undefined) => formatShiftTime(value),
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: 'Requirements',
      key: 'requirements',
      width: 130,
      render: (_text: unknown, record: JobRow) => {
        const count = (record.requirements ?? []).filter(Boolean).length;
        return (
          <Button
            type="link"
            style={{ padding: 0, height: 'auto' }}
            onClick={() => setRequirementsJob(record as JobRequirementsTarget)}
          >
            {count ? `${count} required` : 'Set'}
          </Button>
        );
      },
    },
    {
      title: 'Employees',
      dataIndex: 'usedCount',
      key: 'usedCount',
      width: 120,
    },
    {
      key: 'action',
      width: 72,
      render: (_text: unknown, record: JobRow) => {
        if (record.usedCount !== 0) return null;

        return (
          <div className="list-actions-column">
            <Popconfirm
              title="Are you sure you want to delete this job?"
              onConfirm={() => {
                handleDeleteClicked(record);
              }}
              okText="Yes"
              cancelText="No"
            >
              <Tooltip title="Delete">
                <DeleteOutlined className="list-actions-icon" />
              </Tooltip>
            </Popconfirm>
          </div>
        );
      },
    },
  ];

  const getTableHeader = () => (
    <div className="list-table-header">
      <Space size={12}>
        <Button
          type="primary"
          icon={<PlusCircleOutlined />}
          onClick={handleNewClicked}
        >
          New Job
        </Button>
      </Space>
      <div className="list-table-header-utilities">
        <Space size={8}>
          <EmploymentSettingsButton />
          <Button
            icon={<SyncOutlined />}
            onClick={handleRefresh}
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
          expandable={{
            expandedRowRender: (record: JobRow) => (
              <JobEmployeesPanel jobId={record._id} />
            ),
            rowExpandable: (record: JobRow) => (record.usedCount ?? 0) > 0,
          }}
          footer={() => (
            <Pagination
              current={safePageIndex + 1}
              pageSize={pageSize}
              showSizeChanger
              showTotal={(total, range) =>
                `${range[0]}-${range[1]} of ${total} items`
              }
              onChange={onPaginationChange}
              onShowSizeChange={onPaginationChange}
              total={totalResults}
            />
          )}
        />
      </div>

      <Modal
        title="New Job"
        open={showNewFormModal}
        width={560}
        okText="Save"
        confirmLoading={creating}
        onOk={handleCreateJob}
        onCancel={handleCloseNewForm}
        destroyOnHidden
      >
        <NewForm form={newForm} />
      </Modal>

      <Modal
        title="Edit Job"
        open={editingJobId != null}
        width={560}
        okText="Save"
        confirmLoading={updating}
        onOk={handleUpdateJob}
        onCancel={handleCloseEditForm}
        destroyOnHidden
      >
        <NewForm form={editForm} />
      </Modal>

      <JobRequirementsModal
        job={requirementsJob}
        onClose={() => setRequirementsJob(null)}
      />

    </>
  );
};

export default List;
