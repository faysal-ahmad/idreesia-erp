import React, { useEffect, useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { UserAddOutlined } from '@ant-design/icons';
import { Button, Form, Modal, Select, Space, Tag } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { PersonPickerDrawer } from '/imports/ui/modules/helpers/controls';

import { useAllJobs } from '../common/hooks';
import {
  DOCUMENT_REFETCH_QUERIES,
  SET_HR_DOCUMENT_ASSIGNMENTS,
  hrDocumentEmployeeSource,
} from './gql';

interface Props {
  open: boolean;
  documentId: string;
  jobIds: string[];
  people: Array<{ _id: string; name: string }>;
  onClose(): void;
}

/** Who a document applies to: whole jobs, plus named employees. */
const AssignmentsModal = ({ open, documentId, jobIds, people, onClose }: Props) => {
  const { allJobs } = useAllJobs();
  const [selectedJobIds, setSelectedJobIds] = useState<string[]>([]);
  const [selectedPeople, setSelectedPeople] = useState<Array<{ _id: string; name: string }>>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [setAssignments, { loading }] = useMutation(SET_HR_DOCUMENT_ASSIGNMENTS, {
    refetchQueries: DOCUMENT_REFETCH_QUERIES,
  });

  useEffect(() => {
    if (!open) return;
    setSelectedJobIds(jobIds);
    setSelectedPeople(people);
    // Only when the modal opens.
  }, [open]);

  const handleSave = async () => {
    try {
      await setAssignments({
        variables: {
          documentId,
          jobIds: selectedJobIds,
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
        <Form.Item label="Everyone in these jobs">
          <Select
            mode="multiple"
            allowClear
            optionFilterProp="label"
            value={selectedJobIds}
            onChange={setSelectedJobIds}
            options={(allJobs ?? [])
              .filter(job => job?._id)
              .map(job => ({ value: job?._id as string, label: job?.name }))}
          />
        </Form.Item>
        <Form.Item label="And these employees">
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
        title="Add Employees"
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        source={hrDocumentEmployeeSource}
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

export default AssignmentsModal;
