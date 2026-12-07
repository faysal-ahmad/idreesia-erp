import React, { useEffect } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Checkbox, Form, Input, Modal, Select, Space } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  COMPETENCY_LEVELS,
  CompetencyLevelNames,
} from 'meteor/idreesia-common/constants/hr/qms';

import { ALL_COMPETENCIES, SET_JOB_REQUIREMENTS } from '../competence/gql';

export interface JobRequirementsTarget {
  _id: string;
  name: string;
  responsibilities?: string | null;
  requirements?: Array<{
    competencyId?: string | null;
    requiredLevel?: number | null;
    isMandatory?: boolean | null;
  } | null> | null;
}

interface FormValues {
  responsibilities?: string;
  requirements: Array<{ competencyId?: string; requiredLevel?: number; isMandatory?: boolean }>;
}

interface Props {
  job: JobRequirementsTarget | null;
  onClose(): void;
}

/** What a job requires (competencies at levels) and its responsibilities. */
const JobRequirementsModal = ({ job, onClose }: Props) => {
  const [form] = Form.useForm<FormValues>();
  const { data } = useQuery(ALL_COMPETENCIES, { skip: !job });
  const [setJobRequirements, { loading }] = useMutation(SET_JOB_REQUIREMENTS, {
    refetchQueries: ['allJobs', 'skillsMatrix', 'competenceGaps'],
  });

  useEffect(() => {
    if (!job) return;
    form.setFieldsValue({
      responsibilities: job.responsibilities ?? '',
      requirements: (job.requirements ?? []).flatMap(requirement =>
        requirement?.competencyId
          ? [
              {
                competencyId: requirement.competencyId,
                requiredLevel: requirement.requiredLevel ?? 1,
                isMandatory: !!requirement.isMandatory,
              },
            ]
          : []
      ),
    });
  }, [job]);

  const existingIds = new Set(
    (job?.requirements ?? []).map(requirement => requirement?.competencyId)
  );
  // Inactive competencies are only offered where the job already has them.
  const options = (data?.allCompetencies ?? [])
    .filter(competency => competency?._id && (competency.isActive || existingIds.has(competency._id)))
    .map(competency => ({
      value: competency?._id as string,
      label: competency?.isActive ? competency?.name : `${competency?.name} (inactive)`,
    }));

  const handleSave = async () => {
    let values: FormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    try {
      await setJobRequirements({
        variables: {
          jobId: job?._id as string,
          responsibilities: values.responsibilities || null,
          requirements: (values.requirements ?? []).map(requirement => ({
            competencyId: requirement.competencyId as string,
            requiredLevel: requirement.requiredLevel ?? 1,
            isMandatory: !!requirement.isMandatory,
          })),
        },
      });
      message.success('Requirements saved', 2);
      onClose();
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  return (
    <Modal
      title={job ? `Requirements: ${job.name}` : 'Requirements'}
      open={!!job}
      width={720}
      okText="Save"
      confirmLoading={loading}
      onOk={handleSave}
      onCancel={onClose}
      forceRender
    >
      <Form form={form} layout="vertical" style={{ width: '100%' }}>
        <Form.Item name="responsibilities" label="Responsibilities">
          <Input.TextArea rows={3} placeholder="What the job holder answers for and may decide" />
        </Form.Item>
        <Form.List name="requirements">
          {(fields, { add, remove }) => (
            <>
              {fields.map(field => (
                <Space key={field.key} align="baseline" style={{ display: 'flex' }}>
                  <Form.Item
                    name={[field.name, 'competencyId']}
                    rules={[{ required: true, message: 'Please choose a competency.' }]}
                    style={{ width: 320 }}
                  >
                    <Select
                      showSearch
                      optionFilterProp="label"
                      placeholder="Competency"
                      options={options}
                    />
                  </Form.Item>
                  <Form.Item name={[field.name, 'requiredLevel']} initialValue={1} style={{ width: 160 }}>
                    <Select
                      options={COMPETENCY_LEVELS.map(level => ({
                        value: level,
                        label: CompetencyLevelNames[level],
                      }))}
                    />
                  </Form.Item>
                  <Form.Item name={[field.name, 'isMandatory']} valuePropName="checked">
                    <Checkbox>Mandatory</Checkbox>
                  </Form.Item>
                  <DeleteOutlined
                    className="list-actions-icon"
                    title="Remove"
                    onClick={() => remove(field.name)}
                  />
                </Space>
              ))}
              <Button
                type="dashed"
                icon={<PlusOutlined />}
                onClick={() => add({ requiredLevel: 1, isMandatory: false })}
              >
                Add Requirement
              </Button>
            </>
          )}
        </Form.List>
      </Form>
    </Modal>
  );
};

export default JobRequirementsModal;
