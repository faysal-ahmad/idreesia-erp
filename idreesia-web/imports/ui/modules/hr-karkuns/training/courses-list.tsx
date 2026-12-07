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
  InputNumber,
  Modal,
  Pagination,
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
  KARKUN_COMPETENCY_LEVELS,
  KarkunCompetencyLevelNames,
  KARKUN_TRAINING_DELIVERY_TYPES,
  KarkunTrainingDeliveryType,
  KarkunTrainingDeliveryTypeNames,
  type KarkunTrainingDeliveryTypeValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import type { AllHrKarkunTrainingCoursesQuery } from 'meteor/idreesia-common/types/client-operations';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import { ALL_HR_KARKUN_COMPETENCIES } from '../competence/gql';
import {
  ALL_HR_KARKUN_TRAINING_COURSES,
  CREATE_HR_KARKUN_TRAINING_COURSE,
  REMOVE_HR_KARKUN_TRAINING_COURSE,
  UPDATE_HR_KARKUN_TRAINING_COURSE,
} from './gql';

type CourseRow = NonNullable<NonNullable<AllHrKarkunTrainingCoursesQuery['allHrKarkunTrainingCourses']>[number]> & {
  _id: string;
};

interface FormValues {
  title: string;
  description?: string;
  competencies?: Array<{ competencyId?: string; level?: number }>;
  durationHours?: number | null;
  deliveryType: string;
  isActive: boolean;
}

const DEFAULT_PAGE_SIZE = 20;

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

/** Setup → Training Courses: what can be taught, and what passing gives. */
const KarkunTrainingCoursesList = () => {
  useBreadcrumbs(['HR - Karkuns', 'Setup', 'Training Courses']);
  const { containerRef, scrollY } = useListScrollY();
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [form] = Form.useForm<FormValues>();
  const [editing, setEditing] = useState<CourseRow | null>(null);
  const [open, setOpen] = useState(false);
  const { data, loading, refetch } = useQuery(ALL_HR_KARKUN_TRAINING_COURSES);
  const { data: competenciesData } = useQuery(ALL_HR_KARKUN_COMPETENCIES);
  const options = { refetchQueries: ['allHrKarkunTrainingCourses', 'hrKarkunTrainingNeeds'] };
  const [createCourse, { loading: creating }] = useMutation(CREATE_HR_KARKUN_TRAINING_COURSE, options);
  const [updateCourse, { loading: updating }] = useMutation(UPDATE_HR_KARKUN_TRAINING_COURSE, options);
  const [removeCourse] = useMutation(REMOVE_HR_KARKUN_TRAINING_COURSE, options);

  const courses = (data?.allHrKarkunTrainingCourses ?? []).filter(
    (row): row is CourseRow => !!row?._id
  );

  // Inactive competencies are only offered where the course already has them.
  const linkedIds = new Set(
    (editing?.competencies ?? []).map(competency => competency?.competencyId)
  );
  const competencyOptions = (competenciesData?.allHrKarkunCompetencies ?? [])
    .filter(
      competency =>
        competency?._id && (competency.isActive || linkedIds.has(competency._id))
    )
    .map(competency => ({
      value: competency?._id as string,
      label: competency?.isActive ? competency?.name : `${competency?.name} (inactive)`,
    }));

  const handleNew = () => {
    setEditing(null);
    form.setFieldsValue({
      title: '',
      description: '',
      competencies: [],
      durationHours: null,
      deliveryType: KarkunTrainingDeliveryType.INTERNAL,
      isActive: true,
    });
    setOpen(true);
  };

  const handleEdit = (record: CourseRow) => {
    setEditing(record);
    form.setFieldsValue({
      title: record.title ?? '',
      description: record.description ?? '',
      competencies: (record.competencies ?? []).map(competency => ({
        competencyId: competency?.competencyId ?? undefined,
        level: competency?.level ?? 1,
      })),
      durationHours: record.durationHours ?? null,
      deliveryType: record.deliveryType ?? KarkunTrainingDeliveryType.INTERNAL,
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
      title: values.title,
      description: values.description || null,
      competencies: (values.competencies ?? []).map(competency => ({
        competencyId: competency.competencyId as string,
        level: competency.level ?? 1,
      })),
      durationHours: values.durationHours || null,
      deliveryType: values.deliveryType,
      isActive: values.isActive,
    };
    try {
      if (editing) {
        await updateCourse({ variables: { _id: editing._id, ...variables } });
        message.success('Course updated', 2);
      } else {
        await createCourse({ variables });
        message.success('Course created', 2);
      }
      setOpen(false);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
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

  const totalResults = courses.length;
  const maxPageIndex = Math.max(0, Math.ceil(totalResults / pageSize) - 1);
  const safePageIndex = Math.min(pageIndex, maxPageIndex);
  const pageData = courses.slice(safePageIndex * pageSize, safePageIndex * pageSize + pageSize);

  const columns = [
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: CourseRow) => (
        <Button type="link" style={{ padding: 0, height: 'auto' }} onClick={() => handleEdit(record)}>
          {text}
        </Button>
      ),
    },
    {
      title: 'Gives',
      key: 'competencies',
      render: (_t: unknown, record: CourseRow) =>
        (record.competencies ?? []).length === 0 ? (
          '-'
        ) : (
          <Space size={[4, 4]} wrap>
            {(record.competencies ?? []).map(competency => (
              <Tag key={competency?.competencyId}>
                {competency?.competency?.name} · L{competency?.level}
              </Tag>
            ))}
          </Space>
        ),
    },
    {
      title: 'Delivery',
      key: 'deliveryType',
      width: 110,
      render: (_t: unknown, record: CourseRow) =>
        KarkunTrainingDeliveryTypeNames[record.deliveryType as KarkunTrainingDeliveryTypeValue] ??
        record.deliveryType,
    },
    {
      title: 'Hours',
      dataIndex: 'durationHours',
      key: 'durationHours',
      width: 80,
    },
    {
      title: 'Sessions',
      dataIndex: 'usedCount',
      key: 'usedCount',
      width: 90,
    },
    {
      title: 'Status',
      key: 'isActive',
      width: 110,
      render: (_t: unknown, record: CourseRow) =>
        record.isActive ? <Tag color="green">Active</Tag> : <Tag>Inactive</Tag>,
    },
    {
      key: 'action',
      width: 60,
      render: (_t: unknown, record: CourseRow) =>
        record.usedCount ? null : (
          <div className="list-actions-column">
            <Popconfirm
              title="Are you sure you want to delete this course?"
              onConfirm={() =>
                removeCourse({ variables: { _id: record._id } })
                  .then(() => message.success('Course deleted', 2))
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
          New Course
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
        title={editing ? 'Edit Training Course' : 'New Training Course'}
        open={open}
        width={720}
        okText="Save"
        confirmLoading={creating || updating}
        onOk={handleSave}
        onCancel={() => setOpen(false)}
        forceRender
      >
        <Form form={form} layout="horizontal" style={{ width: '100%' }}>
          <Form.Item
            name="title"
            label="Title"
            rules={[{ required: true, message: 'Please enter a title.' }]}
            {...formItemLayout}
          >
            <Input />
          </Form.Item>
          <Form.Item name="deliveryType" label="Delivery" {...formItemLayout}>
            <Select
              options={KARKUN_TRAINING_DELIVERY_TYPES.map(value => ({
                value,
                label: KarkunTrainingDeliveryTypeNames[value],
              }))}
            />
          </Form.Item>
          <Form.Item name="durationHours" label="Duration (hours)" {...formItemLayout}>
            <InputNumber min={0.5} max={1000} step={0.5} style={{ width: 160 }} />
          </Form.Item>
          <Form.Item
            label="Passing Gives"
            extra="Attendees who are present and pass get these competencies at these levels."
            {...formItemLayout}
          >
            <Form.List name="competencies">
              {(fields, { add, remove }) => (
                <>
                  {fields.map(field => (
                    <Space key={field.key} align="baseline" style={{ display: 'flex' }}>
                      <Form.Item
                        name={[field.name, 'competencyId']}
                        rules={[{ required: true, message: 'Please choose a competency.' }]}
                        style={{ width: 260 }}
                      >
                        <Select
                          showSearch
                          optionFilterProp="label"
                          placeholder="Competency"
                          options={competencyOptions}
                        />
                      </Form.Item>
                      <Form.Item name={[field.name, 'level']} initialValue={1} style={{ width: 150 }}>
                        <Select
                          options={KARKUN_COMPETENCY_LEVELS.map(level => ({
                            value: level,
                            label: KarkunCompetencyLevelNames[level],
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
                  <Button type="dashed" icon={<PlusOutlined />} onClick={() => add({ level: 1 })}>
                    Add Competency
                  </Button>
                </>
              )}
            </Form.List>
          </Form.Item>
          <Form.Item name="description" label="Description" {...formItemLayout}>
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="isActive" label="Active" valuePropName="checked" {...formItemLayout}>
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default KarkunTrainingCoursesList;
