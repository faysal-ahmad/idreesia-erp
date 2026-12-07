import React, { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { Button, Empty, Modal, Select, Space, Spin, Table, Tag } from 'antd';

import type { TrainingNeedsQuery } from 'meteor/idreesia-common/types/client-operations';

import { useAllJobs } from '../common/hooks';
import { TRAINING_NEEDS } from './gql';

type NeedRow = NonNullable<NonNullable<TrainingNeedsQuery['trainingNeeds']>[number]>;

interface Props {
  open: boolean;
  canPlan: boolean;
  onClose(): void;
  // Plan a session of this course for these people.
  onPlan(courseId: string, personIds: string[]): void;
}

/**
 * Who has gaps (missing, below level, expired or expiring competences) and
 * which course would close them.
 */
const TrainingNeedsModal = ({ open, canPlan, onClose, onPlan }: Props) => {
  const [jobId, setJobId] = useState<string | undefined>();
  const { allJobs } = useAllJobs();
  const { data, loading } = useQuery(TRAINING_NEEDS, {
    variables: { jobId: jobId ?? null },
    skip: !open,
    fetchPolicy: 'cache-and-network',
  });

  const needs = (data?.trainingNeeds ?? []).filter((need): need is NeedRow => !!need?.courseId);

  const columns = [
    {
      title: 'Course',
      key: 'course',
      width: 220,
      render: (_t: unknown, need: NeedRow) => need.course?.title,
    },
    {
      title: 'Employees',
      key: 'people',
      render: (_t: unknown, need: NeedRow) => (
        <Space size={[4, 4]} wrap>
          {(need.people ?? []).map(person => (
            <Tag
              key={person?.personId}
              color={person?.appraisalId ? 'purple' : undefined}
              title={[
                (person?.competencies ?? []).map(c => c?.name).join(', '),
                person?.appraisalId ? 'Recommended by an appraisal' : '',
              ]
                .filter(Boolean)
                .join(' · ')}
            >
              {person?.person?.sharedData?.name}
              {person?.person?.employeeData?.job?.name
                ? ` · ${person.person.employeeData.job.name}`
                : ''}
            </Tag>
          ))}
        </Space>
      ),
    },
    {
      key: 'action',
      width: 130,
      render: (_t: unknown, need: NeedRow) =>
        canPlan ? (
          <Button
            size="small"
            onClick={() =>
              onPlan(
                need.courseId as string,
                (need.people ?? []).map(person => person?.personId as string)
              )
            }
          >
            Plan Session
          </Button>
        ) : null,
    },
  ];

  return (
    <Modal
      title="Training Needs"
      open={open}
      width={960}
      footer={<Button onClick={onClose}>Close</Button>}
      onCancel={onClose}
    >
      <Space style={{ marginBottom: 12 }}>
        <Select
          allowClear
          showSearch
          optionFilterProp="label"
          placeholder="All jobs with requirements"
          style={{ width: 280 }}
          value={jobId}
          onChange={value => setJobId(value)}
          options={(allJobs ?? [])
            .filter(job => job?._id && (job.requirements ?? []).length > 0)
            .map(job => ({ value: job?._id as string, label: job?.name }))}
        />
        <Tag color="purple">Recommended by an appraisal</Tag>
      </Space>
      {loading && !data ? (
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <Spin />
        </div>
      ) : (
        <Table
          rowKey="courseId"
          size="small"
          bordered
          pagination={false}
          dataSource={needs}
          columns={columns}
          scroll={{ y: 420 }}
          locale={{
            emptyText: (
              <Empty description="No gaps that an active course would close." />
            ),
          }}
        />
      )}
    </Modal>
  );
};

export default TrainingNeedsModal;
