import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import {
  CheckCircleOutlined,
  DeleteOutlined,
  EditOutlined,
  PaperClipOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import {
  Button,
  DatePicker,
  Form,
  Input,
  Modal,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  Tooltip,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  DISCIPLINARY_TYPES,
  DisciplinaryStatus,
  DisciplinaryTypeNames,
  HrFileOwnerType,
  type DisciplinaryTypeValue,
} from 'meteor/idreesia-common/constants/hr/qms';
import type { DisciplinaryActionsByPersonIdQuery } from 'meteor/idreesia-common/types/client-operations';
import { HrEmployeesSubModulePaths as paths } from '/imports/ui/modules/hr-employees';

import HrFilesPanel from '../common/qms/files-panel';
import { formatQmsDate, fromDateValue, toDateVariable } from '../common/qms/qms-display';
import { PAGED_NCRS } from '../ncrs/gql';
import {
  CLOSE_DISCIPLINARY_ACTION,
  CREATE_DISCIPLINARY_ACTION,
  DISCIPLINARY_ACTIONS_BY_PERSON_ID,
  REMOVE_DISCIPLINARY_ACTION,
  UPDATE_DISCIPLINARY_ACTION,
} from './gql';

type ActionRow = NonNullable<
  NonNullable<DisciplinaryActionsByPersonIdQuery['disciplinaryActionsByPersonId']>[number]
> & { _id: string };

interface RecordValues {
  type: string;
  issuedOn?: Dayjs | null;
  reason: string;
  ncrId?: string | null;
}

interface CloseValues {
  outcome: string;
  closedOn?: Dayjs | null;
}

interface Props {
  employeeId: string;
}

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

const REFETCH = ['disciplinaryActionsByPersonId'];

/**
 * An employee's disciplinary records. Only users with the disciplinary
 * permission see this section; the server checks it on every read and write.
 */
const EmployeeDisciplinary = ({ employeeId }: Props) => {
  // undefined: closed; null: a new record; otherwise the record being edited.
  const [editTarget, setEditTarget] = useState<ActionRow | null | undefined>(undefined);
  const [closeTarget, setCloseTarget] = useState<ActionRow | null>(null);
  const [filesTarget, setFilesTarget] = useState<ActionRow | null>(null);
  const [recordForm] = Form.useForm<RecordValues>();
  const [closeForm] = Form.useForm<CloseValues>();
  const { data, loading } = useQuery(DISCIPLINARY_ACTIONS_BY_PERSON_ID, {
    variables: { personId: employeeId },
  });
  // NCRs about the employee, to link a record to; empty without access to them.
  const { data: ncrsData } = useQuery(PAGED_NCRS, {
    variables: { personId: employeeId, statuses: null, pageIndex: '0', pageSize: '100' },
    skip: editTarget === undefined,
  });
  const options = { refetchQueries: REFETCH };
  const [createAction, { loading: creating }] = useMutation(CREATE_DISCIPLINARY_ACTION, options);
  const [updateAction, { loading: updating }] = useMutation(UPDATE_DISCIPLINARY_ACTION, options);
  const [closeAction, { loading: closing }] = useMutation(CLOSE_DISCIPLINARY_ACTION, options);
  const [removeAction] = useMutation(REMOVE_DISCIPLINARY_ACTION, options);

  const rows = (data?.disciplinaryActionsByPersonId ?? []).filter(
    (row): row is ActionRow => !!row?._id
  );
  const ncrOptions = (ncrsData?.pagedNcrs?.data ?? [])
    .filter(ncr => ncr?._id)
    .map(ncr => ({ value: ncr?._id as string, label: `${ncr?.ncrNo}: ${ncr?.title ?? ''}` }));

  const run = async (promise: Promise<unknown>, success: string) => {
    try {
      await promise;
      message.success(success, 2);
      return true;
    } catch (error) {
      message.error((error as Error).message, 5);
      return false;
    }
  };

  const openRecord = (row: ActionRow | null) => {
    recordForm.resetFields();
    if (row) {
      recordForm.setFieldsValue({
        type: row.type ?? undefined,
        issuedOn: fromDateValue(row.issuedOn),
        reason: row.reason ?? '',
        ncrId: row.ncrId ?? undefined,
      });
    } else {
      recordForm.setFieldsValue({ issuedOn: dayjs().startOf('day') });
    }
    setEditTarget(row);
  };

  const handleSaveRecord = async () => {
    let values: RecordValues;
    try {
      values = await recordForm.validateFields();
    } catch {
      return;
    }
    const variables = {
      type: values.type,
      issuedOn: toDateVariable(values.issuedOn),
      reason: values.reason,
      ncrId: values.ncrId || null,
    };
    const done = editTarget
      ? await run(
          updateAction({ variables: { ...variables, _id: editTarget._id } }),
          'Record saved'
        )
      : await run(
          createAction({ variables: { ...variables, personId: employeeId } }),
          'Record added'
        );
    if (done) setEditTarget(undefined);
  };

  const openClose = (row: ActionRow) => {
    closeForm.resetFields();
    closeForm.setFieldsValue({ closedOn: dayjs().startOf('day') });
    setCloseTarget(row);
  };

  const handleClose = async () => {
    if (!closeTarget) return;
    let values: CloseValues;
    try {
      values = await closeForm.validateFields();
    } catch {
      return;
    }
    const done = await run(
      closeAction({
        variables: {
          _id: closeTarget._id,
          outcome: values.outcome,
          closedOn: toDateVariable(values.closedOn),
        },
      }),
      'Record closed'
    );
    if (done) setCloseTarget(null);
  };

  const columns = [
    {
      title: 'Issued',
      key: 'issuedOn',
      width: 120,
      render: (_t: unknown, row: ActionRow) => formatQmsDate(row.issuedOn),
    },
    {
      title: 'Type',
      key: 'type',
      width: 150,
      render: (_t: unknown, row: ActionRow) =>
        DisciplinaryTypeNames[row.type as DisciplinaryTypeValue] ?? row.type,
    },
    {
      title: 'Reason',
      key: 'reason',
      render: (_t: unknown, row: ActionRow) => (
        <>
          <div style={{ whiteSpace: 'pre-wrap' }}>{row.reason}</div>
          {row.ncr?._id ? (
            <div style={{ fontSize: 12 }}>
              <Link to={paths.ncrPath(row.ncr._id)}>{row.ncr.ncrNo}</Link>
            </div>
          ) : null}
        </>
      ),
    },
    {
      title: 'Outcome',
      key: 'outcome',
      width: 220,
      render: (_t: unknown, row: ActionRow) =>
        row.outcome ? (
          <>
            <div style={{ whiteSpace: 'pre-wrap' }}>{row.outcome}</div>
            <div style={{ color: 'rgba(0, 0, 0, 0.45)', fontSize: 12 }}>
              {formatQmsDate(row.closedOn)}
            </div>
          </>
        ) : (
          '-'
        ),
    },
    {
      title: 'Status',
      key: 'status',
      width: 90,
      render: (_t: unknown, row: ActionRow) =>
        row.status === DisciplinaryStatus.OPEN ? <Tag color="orange">Open</Tag> : <Tag>Closed</Tag>,
    },
    {
      key: 'action',
      width: 130,
      render: (_t: unknown, row: ActionRow) => {
        const isOpen = row.status === DisciplinaryStatus.OPEN;
        return (
          <Space size={8}>
            <Tooltip title={`Files (${row.fileCount ?? 0})`}>
              <PaperClipOutlined className="list-actions-icon" onClick={() => setFilesTarget(row)} />
            </Tooltip>
            {isOpen ? (
              <>
                <Tooltip title="Edit">
                  <EditOutlined className="list-actions-icon" onClick={() => openRecord(row)} />
                </Tooltip>
                <Tooltip title="Close">
                  <CheckCircleOutlined className="list-actions-icon" onClick={() => openClose(row)} />
                </Tooltip>
                <Popconfirm
                  title="Delete this record and its files?"
                  okText="Yes"
                  cancelText="No"
                  onConfirm={() =>
                    run(removeAction({ variables: { _id: row._id } }), 'Record deleted')
                  }
                >
                  <Tooltip title="Delete">
                    <DeleteOutlined className="list-actions-icon" />
                  </Tooltip>
                </Popconfirm>
              </>
            ) : null}
          </Space>
        );
      },
    },
  ];

  return (
    <>
      <Table
        rowKey="_id"
        size="small"
        bordered
        loading={loading}
        pagination={false}
        dataSource={rows}
        columns={columns}
        locale={{ emptyText: 'No disciplinary records.' }}
      />
      <Button style={{ marginTop: 12 }} icon={<PlusOutlined />} onClick={() => openRecord(null)}>
        Add Record
      </Button>

      <Modal
        title={editTarget ? 'Edit Disciplinary Record' : 'New Disciplinary Record'}
        open={editTarget !== undefined}
        width={640}
        okText="Save"
        confirmLoading={creating || updating}
        onOk={handleSaveRecord}
        onCancel={() => setEditTarget(undefined)}
        forceRender
      >
        <Form form={recordForm} layout="horizontal" style={{ width: '100%' }}>
          <Form.Item
            name="type"
            label="Type"
            rules={[{ required: true, message: 'Please choose the type.' }]}
            {...formItemLayout}
          >
            <Select
              options={DISCIPLINARY_TYPES.map(value => ({
                value,
                label: DisciplinaryTypeNames[value],
              }))}
            />
          </Form.Item>
          <Form.Item name="issuedOn" label="Issued On" {...formItemLayout}>
            <DatePicker format="DD MMM YYYY" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="reason"
            label="Reason"
            rules={[{ required: true, message: 'Please give the reason.' }]}
            {...formItemLayout}
          >
            <Input.TextArea rows={4} />
          </Form.Item>
          <Form.Item name="ncrId" label="NCR" {...formItemLayout}>
            <Select
              allowClear
              showSearch
              optionFilterProp="label"
              placeholder="If it came from a corrective action"
              options={ncrOptions}
            />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Close Disciplinary Record"
        open={!!closeTarget}
        okText="Close Record"
        cancelText="Back"
        confirmLoading={closing}
        onOk={handleClose}
        onCancel={() => setCloseTarget(null)}
        forceRender
      >
        <Form form={closeForm} layout="vertical" style={{ width: '100%' }}>
          <Form.Item
            name="outcome"
            label="Outcome"
            rules={[{ required: true, message: 'Please record the outcome.' }]}
          >
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="closedOn" label="Closed on">
            <DatePicker format="DD MMM YYYY" style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Disciplinary Record Files"
        open={!!filesTarget}
        width={720}
        footer={null}
        onCancel={() => setFilesTarget(null)}
        destroyOnHidden
      >
        {filesTarget ? (
          <HrFilesPanel
            ownerType={HrFileOwnerType.DISCIPLINARY}
            ownerId={filesTarget._id}
            canManage
            refetchQueries={REFETCH}
          />
        ) : null}
      </Modal>
    </>
  );
};

export default EmployeeDisciplinary;
