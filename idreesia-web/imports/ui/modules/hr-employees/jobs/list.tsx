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
  CreateJobShiftMutation,
  CreateJobShiftMutationVariables,
  RemoveJobMutation,
  RemoveJobMutationVariables,
  RemoveJobShiftMutation,
  RemoveJobShiftMutationVariables,
  UpdateJobMutation,
  UpdateJobMutationVariables,
  UpdateJobShiftMutation,
  UpdateJobShiftMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';
import { useAllJobs } from '/imports/ui/modules/hr-employees/common/hooks';
import { ShiftForm, type ShiftFormValues } from '/imports/ui/modules/helpers/shifts';

import NewForm, { type NewJobFormValues } from './new-form';
import EmploymentSettingsButton from './employment-settings';
import JobShiftsPanel, { type JobShiftRow } from './shifts-panel';

const DEFAULT_PAGE_SIZE = 20;
const TABLE_HEADER_ROW_HEIGHT = 55;
const VIEWPORT_BOTTOM_GAP = 16;

const CREATE_JOB: TypedDocumentNode<
  CreateJobMutation,
  CreateJobMutationVariables
> = gql`
  mutation createJob($name: String!, $description: String) {
    createJob(name: $name, description: $description) {
      _id
      name
      description
    }
  }
`;

const UPDATE_JOB: TypedDocumentNode<
  UpdateJobMutation,
  UpdateJobMutationVariables
> = gql`
  mutation updateJob($id: String!, $name: String!, $description: String) {
    updateJob(id: $id, name: $name, description: $description) {
      _id
    }
  }
`;

const CREATE_JOB_SHIFT: TypedDocumentNode<
  CreateJobShiftMutation,
  CreateJobShiftMutationVariables
> = gql`
  mutation createJobShift($jobId: String!, $name: String!, $startTime: String, $endTime: String) {
    createJobShift(jobId: $jobId, name: $name, startTime: $startTime, endTime: $endTime) {
      _id
    }
  }
`;

const UPDATE_JOB_SHIFT: TypedDocumentNode<
  UpdateJobShiftMutation,
  UpdateJobShiftMutationVariables
> = gql`
  mutation updateJobShift($_id: String!, $name: String!, $startTime: String, $endTime: String) {
    updateJobShift(_id: $_id, name: $name, startTime: $startTime, endTime: $endTime) {
      _id
    }
  }
`;

const REMOVE_JOB_SHIFT: TypedDocumentNode<
  RemoveJobShiftMutation,
  RemoveJobShiftMutationVariables
> = gql`
  mutation removeJobShift($_id: String!) {
    removeJobShift(_id: $_id)
  }
`;

const toTimeVariable = (value: unknown): string | null => {
  if (value == null || value === '') return null;
  if (dayjs.isDayjs(value)) return value.toISOString();
  if (value instanceof Date) return value.toISOString();
  return String(value);
};

const REMOVE_JOB: TypedDocumentNode<
  RemoveJobMutation,
  RemoveJobMutationVariables
> = gql`
  mutation removeJob($_id: String!) {
    removeJob(_id: $_id)
  }
`;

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
  const [shiftJobId, setShiftJobId] = useState<string | null>(null);
  const [editingShift, setEditingShift] = useState<JobShiftRow | null>(null);
  const [shiftForm] = Form.useForm<ShiftFormValues>();
  const [expandedRowKeys, setExpandedRowKeys] = useState<string[]>([]);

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
  const [createJobShift, { loading: creatingShift }] = useMutation(CREATE_JOB_SHIFT, {
    refetchQueries: ['allJobs'],
  });
  const [updateJobShift, { loading: updatingShift }] = useMutation(UPDATE_JOB_SHIFT, {
    refetchQueries: ['allJobs'],
  });
  const [removeJobShift] = useMutation(REMOVE_JOB_SHIFT, {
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
            description: values.description,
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
      description: record.description ?? undefined,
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
            description: values.description,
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

  const handleCloseShiftForm = () => {
    setShiftJobId(null);
    setEditingShift(null);
    shiftForm.resetFields();
  };

  const handleAddShiftClicked = (record: JobRow) => {
    setEditingShift(null);
    shiftForm.resetFields();
    shiftForm.setFieldsValue({ startTime: dayjs(), endTime: dayjs() });
    setShiftJobId(record._id);
  };

  const handleEditShiftClicked = (jobId: string, shift: JobShiftRow) => {
    setEditingShift(shift);
    shiftForm.setFieldsValue({
      name: shift.name,
      startTime: shift.startTime ? dayjs(shift.startTime) : null,
      endTime: shift.endTime ? dayjs(shift.endTime) : null,
    });
    setShiftJobId(jobId);
  };

  const handleSaveShift = () => {
    const jobId = shiftJobId;
    if (!jobId) return undefined;

    return shiftForm
      .validateFields()
      .then(values => {
        const variables = {
          name: values.name,
          startTime: toTimeVariable(values.startTime),
          endTime: toTimeVariable(values.endTime),
        };
        if (editingShift) {
          return updateJobShift({
            variables: { _id: editingShift._id, ...variables },
          }).then(() => {
            message.success('Shift updated', 2);
            handleCloseShiftForm();
          });
        }
        return createJobShift({ variables: { jobId, ...variables } }).then(() => {
          message.success('Shift created', 2);
          handleCloseShiftForm();
        });
      })
      .catch((error: Error) => {
        if (error?.message) {
          message.error(error.message, 5);
        }
      });
  };

  const handleRemoveShift = (shift: JobShiftRow) => {
    removeJobShift({ variables: { _id: shift._id } }).catch((error: Error) => {
      message.error(error.message, 5);
    });
  };

  const getJobShifts = (record: JobRow): JobShiftRow[] =>
    (record.shifts ?? [])
      .filter(
        (shift): shift is NonNullable<typeof shift> =>
          shift != null && shift._id != null && shift.name != null
      )
      .map(shift => ({
        _id: shift._id as string,
        name: shift.name as string,
        startTime: shift.startTime,
        endTime: shift.endTime,
        usedCount: shift.usedCount,
      }));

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

  // Shift changes refetch the jobs and set loading while the previous result
  // is still here; a full-page spinner would collapse the open job.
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
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: 'Shifts',
      key: 'shifts',
      width: 100,
      render: (_text: unknown, record: JobRow) => record.shifts?.length ?? 0,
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
            expandedRowKeys,
            onExpandedRowsChange: keys => setExpandedRowKeys(keys.map(String)),
            expandedRowRender: (record: JobRow) => (
              <div className="duty-expanded">
                <JobShiftsPanel
                  shifts={getJobShifts(record)}
                  onAdd={() => handleAddShiftClicked(record)}
                  onEdit={shift => handleEditShiftClicked(record._id, shift)}
                  onRemove={handleRemoveShift}
                />
              </div>
            ),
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

      <Modal
        title={editingShift ? 'Edit Shift' : 'New Shift'}
        open={shiftJobId != null}
        width={600}
        okText="Save"
        confirmLoading={creatingShift || updatingShift}
        onOk={handleSaveShift}
        onCancel={handleCloseShiftForm}
        destroyOnHidden
      >
        <ShiftForm form={shiftForm} />
      </Modal>
    </>
  );
};

export default List;
