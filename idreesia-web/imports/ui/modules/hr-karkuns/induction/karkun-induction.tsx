import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import { CheckOutlined, UndoOutlined } from '@ant-design/icons';
import {
  Button,
  DatePicker,
  Descriptions,
  Empty,
  Form,
  Input,
  Modal,
  Popconfirm,
  Select,
  Space,
  Spin,
  Table,
  Tag,
  Tooltip,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  KarkunInductionStatus,
  KarkunInductionStatusColors,
  KarkunInductionStatusNames,
  type KarkunInductionStatusValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import type { HrKarkunInductionQuery } from 'meteor/idreesia-common/types/client-operations';
import { HrKarkunsSubModulePaths as paths } from '/imports/ui/modules/hr-karkuns';

import { formatQmsDate, toDateVariable, useKarkunQmsAccess } from '../common/qms/qms-display';
import {
  ALL_HR_KARKUN_INDUCTION_TEMPLATES,
  CANCEL_HR_KARKUN_INDUCTION,
  COMPLETE_HR_KARKUN_INDUCTION_ITEM,
  HR_KARKUN_INDUCTION,
  REOPEN_HR_KARKUN_INDUCTION_ITEM,
  START_HR_KARKUN_INDUCTION,
} from './gql';

type Induction = NonNullable<HrKarkunInductionQuery['hrKarkunInduction']>;
type ItemRow = NonNullable<NonNullable<Induction['items']>[number]> & { _id: string };

interface Props {
  karkunId: string;
}

const REFETCH = ['hrKarkunInduction'];

/** The karkun's induction checklist, ticked off by HR. */
const KarkunInduction = ({ karkunId }: Props) => {
  const { canManageTraining } = useKarkunQmsAccess();
  const [completing, setCompleting] = useState<ItemRow | null>(null);
  const [startOpen, setStartOpen] = useState(false);
  const [completeForm] = Form.useForm<{ completedOn: Dayjs; remarks?: string }>();
  const [startForm] = Form.useForm<{ templateId?: string; startedOn: Dayjs }>();
  const { data, loading } = useQuery(HR_KARKUN_INDUCTION, { variables: { personId: karkunId } });
  const { data: templatesData } = useQuery(ALL_HR_KARKUN_INDUCTION_TEMPLATES, {
    skip: !startOpen,
  });
  const [completeItem, { loading: saving }] = useMutation(COMPLETE_HR_KARKUN_INDUCTION_ITEM, {
    refetchQueries: REFETCH,
  });
  const [reopenItem] = useMutation(REOPEN_HR_KARKUN_INDUCTION_ITEM, { refetchQueries: REFETCH });
  const [startInduction, { loading: starting }] = useMutation(START_HR_KARKUN_INDUCTION, {
    refetchQueries: REFETCH,
  });
  const [cancelInduction, { loading: cancelling }] = useMutation(CANCEL_HR_KARKUN_INDUCTION, {
    refetchQueries: REFETCH,
  });

  if (loading && !data) return <Spin />;

  const induction = data?.hrKarkunInduction;
  const isOpen = induction?.status === KarkunInductionStatus.OPEN;
  const items = (induction?.items ?? []).filter((item): item is ItemRow => !!item?._id);
  const doneCount = items.filter(item => item.completedOn).length;

  const handleComplete = async () => {
    if (!completing || !induction?._id) return;
    let values: { completedOn: Dayjs; remarks?: string };
    try {
      values = await completeForm.validateFields();
    } catch {
      return;
    }
    try {
      await completeItem({
        variables: {
          _id: induction._id,
          version: induction.version as number,
          itemId: completing._id,
          completedOn: toDateVariable(values.completedOn),
          remarks: values.remarks || null,
        },
      });
      message.success('Done', 2);
      setCompleting(null);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  const handleStart = async () => {
    let values: { templateId?: string; startedOn: Dayjs };
    try {
      values = await startForm.validateFields();
    } catch {
      return;
    }
    try {
      await startInduction({
        variables: {
          personId: karkunId,
          templateId: values.templateId ?? null,
          startedOn: toDateVariable(values.startedOn),
        },
      });
      message.success('Induction started', 2);
      setStartOpen(false);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  const columns = [
    {
      title: 'Item',
      key: 'title',
      render: (_t: unknown, item: ItemRow) => (
        <Space direction="vertical" size={0}>
          {item.title}
          {item.document?._id ? (
            <Link to={paths.documentPath(item.document._id)}>
              {item.document.documentNo} · {item.document.title}
            </Link>
          ) : null}
          {item.course?._id ? <span>Course: {item.course.title}</span> : null}
        </Space>
      ),
    },
    {
      title: 'Done On',
      key: 'completedOn',
      width: 130,
      render: (_t: unknown, item: ItemRow) =>
        item.completedOn ? formatQmsDate(item.completedOn) : <Tag color="orange">To do</Tag>,
    },
    { title: 'Remarks', dataIndex: 'remarks', key: 'remarks', width: 240 },
    ...(canManageTraining && isOpen
      ? [
          {
            key: 'action',
            width: 60,
            render: (_t: unknown, item: ItemRow) => (
              <div className="list-actions-column">
                {item.completedOn ? (
                  <Popconfirm
                    title="Mark this item not done?"
                    okText="Yes"
                    cancelText="No"
                    onConfirm={() =>
                      reopenItem({
                        variables: {
                          _id: induction?._id as string,
                          version: induction?.version as number,
                          itemId: item._id,
                        },
                      })
                        .then(() => message.success('Unticked', 2))
                        .catch((error: Error) => message.error(error.message, 5))
                    }
                  >
                    <Tooltip title="Not done">
                      <UndoOutlined className="list-actions-icon" />
                    </Tooltip>
                  </Popconfirm>
                ) : (
                  <Tooltip title="Done">
                    <CheckOutlined
                      className="list-actions-icon"
                      onClick={() => {
                        completeForm.setFieldsValue({ completedOn: dayjs().startOf('day'), remarks: undefined });
                        setCompleting(item);
                      }}
                    />
                  </Tooltip>
                )}
              </div>
            ),
          },
        ]
      : []),
  ];

  const startButton =
    canManageTraining && !isOpen ? (
      <Button
        style={{ marginTop: induction ? 12 : 0 }}
        onClick={() => {
          startForm.setFieldsValue({ templateId: undefined, startedOn: dayjs().startOf('day') });
          setStartOpen(true);
        }}
      >
        {induction ? 'Start a New Induction' : 'Start Induction'}
      </Button>
    ) : null;

  const cancelButton =
    canManageTraining && isOpen ? (
      <Popconfirm
        title="Cancel this induction?"
        okText="Yes"
        cancelText="No"
        onConfirm={() =>
          cancelInduction({ variables: { _id: induction?._id as string } })
            .then(() => message.success('Induction cancelled', 2))
            .catch((error: Error) => message.error(error.message, 5))
        }
      >
        <Button style={{ marginTop: 12 }} loading={cancelling}>
          Cancel Induction
        </Button>
      </Popconfirm>
    ) : null;

  const status = induction?.status as KarkunInductionStatusValue | undefined;

  return (
    <>
      {induction?._id ? (
        <>
          <Descriptions
            column={1}
            size="small"
            labelStyle={{ width: 160 }}
            style={{ marginBottom: 12 }}
            items={[
              { key: 'template', label: 'Checklist', children: induction.templateName },
              { key: 'started', label: 'Started On', children: formatQmsDate(induction.startedOn) },
              {
                key: 'status',
                label: 'Status',
                children: (
                  <Space size={8}>
                    {status ? (
                      <Tag color={KarkunInductionStatusColors[status]}>{KarkunInductionStatusNames[status]}</Tag>
                    ) : null}
                    {`${doneCount} of ${items.length} done`}
                  </Space>
                ),
              },
            ]}
          />
          <Table
            rowKey="_id"
            size="small"
            bordered
            pagination={false}
            dataSource={items}
            columns={columns}
          />
          {startButton}
          {cancelButton}
        </>
      ) : (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="No induction. HR starts one from the template for the karkun's duties."
        >
          {startButton}
        </Empty>
      )}

      <Modal
        title={completing ? `Done: ${completing.title}` : 'Done'}
        open={!!completing}
        okText="Save"
        confirmLoading={saving}
        onOk={handleComplete}
        onCancel={() => setCompleting(null)}
        forceRender
      >
        <Form form={completeForm} layout="vertical" style={{ width: '100%' }}>
          <Form.Item
            name="completedOn"
            label="Done On"
            rules={[{ required: true, message: 'Please enter the date.' }]}
          >
            <DatePicker format="DD MMM YYYY" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="remarks" label="Remarks">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Start Induction"
        open={startOpen}
        okText="Start"
        confirmLoading={starting}
        onOk={handleStart}
        onCancel={() => setStartOpen(false)}
        forceRender
      >
        <Form form={startForm} layout="vertical" style={{ width: '100%' }}>
          <Form.Item
            name="templateId"
            label="Checklist"
            extra="Leave empty to use the template for one of the karkun's duties, or the default."
          >
            <Select
              allowClear
              options={(templatesData?.allHrKarkunInductionTemplates ?? [])
                .filter(template => template?._id && template.isActive)
                .map(template => ({ value: template?._id as string, label: template?.name }))}
            />
          </Form.Item>
          <Form.Item
            name="startedOn"
            label="Started On"
            rules={[{ required: true, message: 'Please enter the date.' }]}
          >
            <DatePicker format="DD MMM YYYY" style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default KarkunInduction;
