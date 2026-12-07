import React, { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { Button, Empty, Modal, Select, Space, Spin, Table, Tag } from 'antd';

import type { HrKarkunTrainingNeedsQuery } from 'meteor/idreesia-common/types/client-operations';

import { HR_KARKUN_QMS_DUTIES } from '../competence/gql';
import { karkunDutyNames } from '../common/qms/qms-display';
import { HR_KARKUN_TRAINING_NEEDS } from './gql';

type NeedRow = NonNullable<NonNullable<HrKarkunTrainingNeedsQuery['hrKarkunTrainingNeeds']>[number]>;

interface Props {
  open: boolean;
  canPlan: boolean;
  onClose(): void;
  // Plan a session of this course for these karkuns.
  onPlan(courseId: string, personIds: string[]): void;
}

/**
 * Who has gaps (missing, below level, expired or expiring competences) and
 * which course would close them.
 */
const KarkunTrainingNeedsModal = ({ open, canPlan, onClose, onPlan }: Props) => {
  const [dutyId, setDutyId] = useState<string | undefined>();
  const { data: dutiesData } = useQuery(HR_KARKUN_QMS_DUTIES, { skip: !open });
  const { data, loading } = useQuery(HR_KARKUN_TRAINING_NEEDS, {
    variables: { dutyId: dutyId ?? null },
    skip: !open,
    fetchPolicy: 'cache-and-network',
  });

  const needs = (data?.hrKarkunTrainingNeeds ?? []).filter(
    (need): need is NeedRow => !!need?.courseId
  );

  const columns = [
    {
      title: 'Course',
      key: 'course',
      width: 220,
      render: (_t: unknown, need: NeedRow) => need.course?.title,
    },
    {
      title: 'Karkuns',
      key: 'people',
      render: (_t: unknown, need: NeedRow) => (
        <Space size={[4, 4]} wrap>
          {(need.people ?? []).map(person => {
            const duties = karkunDutyNames(person?.person?.karkunData?.teams);
            return (
              <Tag
                key={person?.personId}
                title={(person?.competencies ?? []).map(c => c?.name).join(', ')}
              >
                {person?.person?.sharedData?.name}
                {duties ? ` · ${duties}` : ''}
              </Tag>
            );
          })}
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
          placeholder="All duties with requirements"
          style={{ width: 280 }}
          value={dutyId}
          onChange={value => setDutyId(value)}
          options={(dutiesData?.allMSDuties ?? [])
            .filter(duty => duty?._id && (duty.requirements ?? []).length > 0)
            .map(duty => ({ value: duty?._id as string, label: duty?.name }))}
        />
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
            emptyText: <Empty description="No gaps that an active course would close." />,
          }}
        />
      )}
    </Modal>
  );
};

export default KarkunTrainingNeedsModal;
