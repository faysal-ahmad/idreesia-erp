import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import dayjs, { type Dayjs } from 'dayjs';
import { useQuery } from '@apollo/client/react';
import {
  BulbOutlined,
  FilterOutlined,
  PlusCircleOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import {
  Badge,
  Button,
  Checkbox,
  DatePicker,
  Flex,
  Form,
  Pagination,
  Popover,
  Select,
  Space,
  Spin,
  Table,
  Tag,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import {
  TRAINING_SESSION_STATUSES,
  TrainingSessionStatusColors,
  TrainingSessionStatusNames,
  type TrainingSessionStatusValue,
} from 'meteor/idreesia-common/constants/hr/qms';
import type { PagedTrainingSessionsQuery } from 'meteor/idreesia-common/types/client-operations';
import { HrEmployeesSubModulePaths as paths } from '/imports/ui/modules/hr-employees';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';
import { usePageHelp } from '/imports/ui/modules/common/page-help';

import { formatQmsDate, useQmsAccess } from '../common/qms/qms-display';
import { ALL_TRAINING_COURSES, PAGED_TRAINING_SESSIONS } from './gql';
import SessionModal, { type SessionModalTarget } from './session-modal';
import TrainingNeedsModal from './training-needs-modal';
import TrainingSessionsHelp from './sessions-list-help';

type SessionRow = NonNullable<
  NonNullable<NonNullable<PagedTrainingSessionsQuery['pagedTrainingSessions']>['data']>[number]
>;

interface FilterFormValues {
  status?: string;
  courseId?: string;
  dates?: [Dayjs, Dayjs] | null;
  effectivenessDue?: boolean;
}

const PARAM_NAMES = [
  'status',
  'courseId',
  'fromDate',
  'toDate',
  'effectivenessDue',
  'pageIndex',
  'pageSize',
];

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

export const formatSessionDates = (session: {
  scheduledOn?: string | null;
  endsOn?: string | null;
}) =>
  session.endsOn && session.endsOn !== session.scheduledOn
    ? `${formatQmsDate(session.scheduledOn)} to ${formatQmsDate(session.endsOn)}`
    : formatQmsDate(session.scheduledOn);

export const sessionTrainer = (session: {
  trainerName?: string | null;
  trainer?: { sharedData?: { name?: string | null } | null } | null;
}) => session.trainer?.sharedData?.name ?? session.trainerName ?? '';

/** Quality → Training: training sessions, newest first. */
const SessionsList = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['HR - Employees', 'Quality', 'Training']);
  usePageHelp(<TrainingSessionsHelp />);
  const { containerRef, scrollY } = useListScrollY();
  const { canManageTraining } = useQmsAccess();
  const [filterForm] = Form.useForm<FilterFormValues>();
  const [filterOpen, setFilterOpen] = useState(false);
  const [needsOpen, setNeedsOpen] = useState(false);
  const [sessionTarget, setSessionTarget] = useState<SessionModalTarget | null>(null);
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: PARAM_NAMES,
  });

  const status = String(queryParams.status ?? '');
  const courseId = String(queryParams.courseId ?? '');
  const fromDate = String(queryParams.fromDate ?? '');
  const toDate = String(queryParams.toDate ?? '');
  const effectivenessDue = String(queryParams.effectivenessDue ?? '') === 'true';
  const pageIndex = Number(queryParams.pageIndex ?? 0) || 0;
  const pageSize = Number(queryParams.pageSize ?? 20) || 20;

  const { data: coursesData } = useQuery(ALL_TRAINING_COURSES);
  const { data, loading, refetch } = useQuery(PAGED_TRAINING_SESSIONS, {
    variables: {
      statuses: status ? [status] : null,
      courseId: courseId || null,
      fromDate: fromDate || null,
      toDate: toDate || null,
      effectivenessDue: effectivenessDue || null,
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    },
  });

  const courses = (coursesData?.allTrainingCourses ?? []).filter(course => course?._id);
  const courseTitle = (id: string) => courses.find(course => course?._id === id)?.title ?? id;

  const chips: Array<{ key: string; label: string; clear: Record<string, string> }> = [];
  if (status) {
    chips.push({
      key: 'status',
      label: `Status: ${TrainingSessionStatusNames[status as TrainingSessionStatusValue] ?? status}`,
      clear: { status: '' },
    });
  }
  if (courseId) {
    chips.push({ key: 'courseId', label: `Course: ${courseTitle(courseId)}`, clear: { courseId: '' } });
  }
  if (fromDate || toDate) {
    chips.push({
      key: 'dates',
      label: `Dates: ${fromDate || '…'} to ${toDate || '…'}`,
      clear: { fromDate: '', toDate: '' },
    });
  }
  if (effectivenessDue) {
    chips.push({
      key: 'effectivenessDue',
      label: 'Effectiveness due',
      clear: { effectivenessDue: '' },
    });
  }

  const openFilter = (nextOpen: boolean) => {
    if (nextOpen) {
      filterForm.setFieldsValue({
        status: status || undefined,
        courseId: courseId || undefined,
        dates: fromDate && toDate ? [dayjs(fromDate), dayjs(toDate)] : null,
        effectivenessDue,
      });
    }
    setFilterOpen(nextOpen);
  };

  const handleFilter = (values: FilterFormValues) => {
    setPageParams({
      pageIndex: 0,
      status: values.status || '',
      courseId: values.courseId || '',
      fromDate: values.dates?.[0]?.format('YYYY-MM-DD') ?? '',
      toDate: values.dates?.[1]?.format('YYYY-MM-DD') ?? '',
      effectivenessDue: values.effectivenessDue ? 'true' : '',
    });
    setFilterOpen(false);
  };

  const rows = (data?.pagedTrainingSessions?.data ?? []).filter(
    (row): row is SessionRow => !!row?._id
  );

  const columns = [
    {
      title: 'Session',
      key: 'title',
      render: (_t: unknown, record: SessionRow) => (
        <Link to={paths.trainingSessionPath(record._id as string)}>{record.title}</Link>
      ),
    },
    {
      title: 'Course',
      key: 'course',
      width: 220,
      render: (_t: unknown, record: SessionRow) => record.course?.title,
    },
    {
      title: 'Dates',
      key: 'dates',
      width: 220,
      render: (_t: unknown, record: SessionRow) => formatSessionDates(record),
    },
    {
      title: 'Trainer',
      key: 'trainer',
      width: 180,
      render: (_t: unknown, record: SessionRow) => sessionTrainer(record),
    },
    {
      title: 'Attendees',
      dataIndex: 'attendeeCount',
      key: 'attendeeCount',
      width: 100,
    },
    {
      title: 'Status',
      key: 'status',
      width: 120,
      render: (_t: unknown, record: SessionRow) => (
        <Tag color={TrainingSessionStatusColors[record.status as TrainingSessionStatusValue]}>
          {TrainingSessionStatusNames[record.status as TrainingSessionStatusValue] ?? record.status}
        </Tag>
      ),
    },
  ];

  const filterPanel = (
    <div className="list-filter-panel" style={{ width: 520 }}>
      <Form form={filterForm} layout="horizontal" style={{ width: '100%' }} onFinish={handleFilter}>
        <Form.Item name="status" label="Status" {...formItemLayout}>
          <Select
            allowClear
            options={TRAINING_SESSION_STATUSES.map(value => ({
              value,
              label: TrainingSessionStatusNames[value],
            }))}
          />
        </Form.Item>
        <Form.Item name="courseId" label="Course" {...formItemLayout}>
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            options={courses.map(course => ({ value: course?._id, label: course?.title }))}
          />
        </Form.Item>
        <Form.Item name="dates" label="Dates" {...formItemLayout}>
          <DatePicker.RangePicker format="DD MMM YYYY" style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item
          name="effectivenessDue"
          label="Effectiveness"
          valuePropName="checked"
          {...formItemLayout}
        >
          <Checkbox>Only sessions due an effectiveness check</Checkbox>
        </Form.Item>
        <Form.Item style={{ marginBottom: 0 }}>
          <Flex justify="flex-end">
            <Button type="primary" htmlType="submit">
              Search
            </Button>
          </Flex>
        </Form.Item>
      </Form>
    </div>
  );

  const getTableHeader = () => (
    <div className="list-table-header">
      <Space size={12}>
        {canManageTraining ? (
          <Button
            type="primary"
            icon={<PlusCircleOutlined />}
            onClick={() => setSessionTarget({ mode: 'new' })}
          >
            New Session
          </Button>
        ) : null}
        <Button icon={<BulbOutlined />} onClick={() => setNeedsOpen(true)}>
          Training Needs
        </Button>
      </Space>
      <div className="list-table-header-utilities">
        <Space size={8}>
          <Popover
            trigger="click"
            placement="bottomRight"
            open={filterOpen}
            onOpenChange={openFilter}
            content={filterPanel}
          >
            <Badge count={chips.length} size="small" offset={[-2, 2]}>
              <Button icon={<FilterOutlined />}>Filter</Button>
            </Badge>
          </Popover>
          <Button
            icon={<SyncOutlined />}
            onClick={() => refetch().then(() => message.success('Data Reloaded', 2))}
            title="Reload Data"
          />
        </Space>
        {chips.length > 0 ? (
          <Flex wrap="wrap" gap={8} align="center" justify="flex-end" className="list-filter-chips">
            {chips.map(chip => (
              <Tag
                key={chip.key}
                closable
                onClose={event => {
                  event.preventDefault();
                  setPageParams({ pageIndex: 0, ...chip.clear });
                }}
              >
                {chip.label}
              </Tag>
            ))}
            <Button
              type="link"
              size="small"
              onClick={() =>
                setPageParams({
                  pageIndex: 0,
                  status: '',
                  courseId: '',
                  fromDate: '',
                  toDate: '',
                  effectivenessDue: '',
                })
              }
            >
              Clear all
            </Button>
          </Flex>
        ) : null}
      </div>
    </div>
  );

  return (
    <div className="list-container" ref={containerRef}>
      {loading && !data ? (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <Spin size="large" />
        </div>
      ) : (
        <Table
          className="list-table"
          rowKey="_id"
          dataSource={rows}
          columns={columns}
          title={getTableHeader}
          bordered
          size="middle"
          tableLayout="fixed"
          pagination={false}
          scroll={{ y: scrollY }}
          footer={() => (
            <Pagination
              current={pageIndex + 1}
              pageSize={pageSize}
              showSizeChanger
              showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
              onChange={(page, size) => setPageParams({ pageIndex: page - 1, pageSize: size })}
              total={data?.pagedTrainingSessions?.totalResults ?? 0}
            />
          )}
        />
      )}
      <TrainingNeedsModal
        open={needsOpen}
        canPlan={canManageTraining}
        onClose={() => setNeedsOpen(false)}
        onPlan={(plannedCourseId, personIds) => {
          setNeedsOpen(false);
          setSessionTarget({
            mode: 'new',
            courseId: plannedCourseId,
            attendeePersonIds: personIds,
          });
        }}
      />
      <SessionModal
        target={sessionTarget}
        onClose={() => setSessionTarget(null)}
        onCreated={sessionId => history.push(paths.trainingSessionPath(sessionId))}
      />
    </div>
  );
};

export default SessionsList;
