import React, { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { UserAddOutlined } from '@ant-design/icons';
import { Button, Form, Modal, Select, Space, Tag } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { PersonPickerDrawer } from '/imports/ui/modules/helpers/controls';

import {
  ALL_HR_KARKUN_DOCUMENT_DUTIES,
  ALL_HR_KARKUN_DOCUMENT_TEAMS,
  KARKUN_DOCUMENT_REFETCH_QUERIES,
  SET_HR_KARKUN_DOCUMENT_ASSIGNMENTS,
  hrKarkunDocumentKarkunSource,
} from './gql';

interface Props {
  open: boolean;
  documentId: string;
  dutyIds: string[];
  teamIds: string[];
  people: Array<{ _id: string; name: string }>;
  onClose(): void;
}

/** Who a document applies to: whole duties, whole teams, plus named karkuns. */
const KarkunAssignmentsModal = ({ open, documentId, dutyIds, teamIds, people, onClose }: Props) => {
  const { data: dutiesData } = useQuery(ALL_HR_KARKUN_DOCUMENT_DUTIES, { skip: !open });
  const { data: teamsData } = useQuery(ALL_HR_KARKUN_DOCUMENT_TEAMS, { skip: !open });
  const [selectedDutyIds, setSelectedDutyIds] = useState<string[]>([]);
  const [selectedTeamIds, setSelectedTeamIds] = useState<string[]>([]);
  const [selectedPeople, setSelectedPeople] = useState<Array<{ _id: string; name: string }>>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [setAssignments, { loading }] = useMutation(SET_HR_KARKUN_DOCUMENT_ASSIGNMENTS, {
    refetchQueries: KARKUN_DOCUMENT_REFETCH_QUERIES,
  });

  useEffect(() => {
    if (!open) return;
    setSelectedDutyIds(dutyIds);
    setSelectedTeamIds(teamIds);
    setSelectedPeople(people);
    // Only when the modal opens.
  }, [open]);

  const handleSave = async () => {
    try {
      await setAssignments({
        variables: {
          documentId,
          dutyIds: selectedDutyIds,
          teamIds: selectedTeamIds,
          personIds: selectedPeople.map(person => person._id),
        },
      });
      message.success('Saved', 2);
      onClose();
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  return (
    <Modal
      title="Who It Applies To"
      open={open}
      width={680}
      okText="Save"
      confirmLoading={loading}
      onOk={handleSave}
      onCancel={onClose}
    >
      <Form layout="vertical" style={{ width: '100%' }}>
        <Form.Item label="Everyone on these duties">
          <Select
            mode="multiple"
            allowClear
            optionFilterProp="label"
            value={selectedDutyIds}
            onChange={setSelectedDutyIds}
            options={(dutiesData?.allHrKarkunDocumentDuties ?? [])
              .filter(duty => duty?._id)
              .map(duty => ({ value: duty?._id as string, label: duty?.name }))}
          />
        </Form.Item>
        <Form.Item label="Everyone in these teams">
          <Select
            mode="multiple"
            allowClear
            optionFilterProp="label"
            value={selectedTeamIds}
            onChange={setSelectedTeamIds}
            options={(teamsData?.allHrKarkunDocumentTeams ?? [])
              .filter(team => team?._id)
              .map(team => ({
                value: team?._id as string,
                label: team?.duty?.name ? `${team?.name} (${team.duty.name})` : team?.name,
              }))}
          />
        </Form.Item>
        <Form.Item label="And these karkuns">
          <Space size={[4, 8]} wrap>
            {selectedPeople.map(person => (
              <Tag
                key={person._id}
                closable
                onClose={event => {
                  event.preventDefault();
                  setSelectedPeople(current => current.filter(item => item._id !== person._id));
                }}
              >
                {person.name}
              </Tag>
            ))}
            <Button size="small" icon={<UserAddOutlined />} onClick={() => setPickerOpen(true)}>
              Add
            </Button>
          </Space>
        </Form.Item>
      </Form>
      <PersonPickerDrawer
        title="Add Karkuns"
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        source={hrKarkunDocumentKarkunSource}
        mode="multi"
        selectedIds={selectedPeople.map(person => person._id)}
        selectedLabel="Added"
        onPick={person =>
          setSelectedPeople(current =>
            current.some(item => item._id === person._id)
              ? current
              : [...current, { _id: person._id, name: person.name ?? '' }]
          )
        }
      />
    </Modal>
  );
};

export default KarkunAssignmentsModal;
