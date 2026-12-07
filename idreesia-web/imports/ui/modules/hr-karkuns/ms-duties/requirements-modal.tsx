import React, { useEffect } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Checkbox, Form, Modal, Select, Space } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  KARKUN_COMPETENCY_LEVELS,
  KarkunCompetencyLevelNames,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';

import {
  ALL_HR_KARKUN_COMPETENCIES,
  SET_HR_KARKUN_DUTY_REQUIREMENTS,
} from '../competence/gql';

export interface DutyRequirementsTarget {
  _id: string;
  name: string;
  requirements?: Array<{
    competencyId?: string | null;
    requiredLevel?: number | null;
    isMandatory?: boolean | null;
  } | null> | null;
}

interface FormValues {
  requirements: Array<{ competencyId?: string; requiredLevel?: number; isMandatory?: boolean }>;
}

interface Props {
  duty: DutyRequirementsTarget | null;
  onClose(): void;
}

/** What a duty requires of its karkuns (competencies at levels). */
const DutyRequirementsModal = ({ duty, onClose }: Props) => {
  const [form] = Form.useForm<FormValues>();
  const { data } = useQuery(ALL_HR_KARKUN_COMPETENCIES, { skip: !duty });
  const [setDutyRequirements, { loading }] = useMutation(SET_HR_KARKUN_DUTY_REQUIREMENTS, {
    refetchQueries: [
      'listAllMSDuties',
      'hrKarkunQmsDuties',
      'hrKarkunSkillsMatrix',
      'hrKarkunCompetenceGaps',
      'hrKarkunDutyCompetenceWarnings',
    ],
  });

  useEffect(() => {
    if (!duty) return;
    form.setFieldsValue({
      requirements: (duty.requirements ?? []).flatMap(requirement =>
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
  }, [duty]);

  const existingIds = new Set(
    (duty?.requirements ?? []).map(requirement => requirement?.competencyId)
  );
  // Inactive competencies are only offered where the duty already has them.
  const options = (data?.allHrKarkunCompetencies ?? [])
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
      await setDutyRequirements({
        variables: {
          dutyId: duty?._id as string,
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
      title={duty ? `Requirements: ${duty.name}` : 'Requirements'}
      open={!!duty}
      width={720}
      okText="Save"
      confirmLoading={loading}
      onOk={handleSave}
      onCancel={onClose}
      forceRender
    >
      <Form form={form} layout="vertical" style={{ width: '100%' }}>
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
                      options={KARKUN_COMPETENCY_LEVELS.map(level => ({
                        value: level,
                        label: KarkunCompetencyLevelNames[level],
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

export default DutyRequirementsModal;
