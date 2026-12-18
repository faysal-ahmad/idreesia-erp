import React, { useState } from 'react';
import { type RouteComponentProps } from 'react-router';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import { DeleteOutlined, UserAddOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Collapse,
  DatePicker,
  Descriptions,
  Empty,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Select,
  Space,
  Spin,
  Table,
  Tag,
  Tooltip,
  type CollapseProps,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import {
  CompetencyLevelNames,
  EFFECTIVENESS_RATING_LABELS,
  HrFileOwnerType,
  TRAINING_ATTENDANCES,
  TRAINING_RESULTS,
  TrainingAttendance,
  TrainingAttendanceNames,
  TrainingResult,
  TrainingResultNames,
  TrainingSessionStatus,
  TrainingSessionStatusColors,
  TrainingSessionStatusNames,
  type TrainingAttendanceValue,
  type TrainingResultValue,
  type TrainingSessionStatusValue,
} from 'meteor/idreesia-common/constants/hr/qms';
import type { TrainingSessionByIdQuery } from 'meteor/idreesia-common/types/client-operations';
import { PersonName, PersonPickerDrawer } from '/imports/ui/modules/helpers/controls';
import { HrEmployeesSubModulePaths as paths } from '/imports/ui/modules/hr-employees';
import AuditInfo from '/imports/ui/modules/common/audit-info/audit-info';
import { usePageHelp } from '/imports/ui/modules/common/page-help';

import HrFilesPanel from '../common/qms/files-panel';
import { formatQmsDate, toDateVariable, useQmsAccess } from '../common/qms/qms-display';
import {
  ADD_TRAINING_ATTENDEES,
  CANCEL_TRAINING_SESSION,
  COMPLETE_TRAINING_SESSION,
  RECORD_TRAINING_EFFECTIVENESS,
  REMOVE_TRAINING_ATTENDEE,
  TRAINING_REFETCH_QUERIES,
  TRAINING_SESSION_BY_ID,
  hrTrainingEmployeeSource,
} from './gql';
import SessionModal, { type SessionModalTarget } from './session-modal';
import { formatSessionDates, sessionTrainer } from './sessions-list';
import TrainingSessionViewHelp from './session-view-help';

type Props = RouteComponentProps<{ sessionId: string }>;
type Session = NonNullable<TrainingSessionByIdQuery['trainingSessionById']>;
type AttendeeRow = NonNullable<NonNullable<Session['attendees']>[number]> & { personId: string };

interface EffectivenessValues {
  rating: number;
  evaluatedOn: Dayjs;
  remarks?: string;
}

interface ResultValues {
  results: Array<{
    personId: string;
    name?: string | null;
    attendance: string;
    result?: string;
    score?: number | null;
    remarks?: string;
  }>;
}

/** One training session: its attendees, completion and files. */
const SessionView = ({ match, history }: Props) => {
  const { sessionId } = match.params;
  const { canManageTraining } = useQmsAccess();
  const [resultsForm] = Form.useForm<ResultValues>();
  const [cancelForm] = Form.useForm<{ cancellationReason?: string }>();
  const [showComplete, setShowComplete] = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [editTarget, setEditTarget] = useState<SessionModalTarget | null>(null);
  const [effectivenessFor, setEffectivenessFor] = useState<AttendeeRow | null>(null);
  const [effectivenessForm] = Form.useForm<EffectivenessValues>();
  const { data, loading } = useQuery(TRAINING_SESSION_BY_ID, { variables: { _id: sessionId } });
  const options = { refetchQueries: TRAINING_REFETCH_QUERIES };
  const [addAttendees] = useMutation(ADD_TRAINING_ATTENDEES, options);
  const [removeAttendee] = useMutation(REMOVE_TRAINING_ATTENDEE, options);
  const [complete, { loading: completing }] = useMutation(COMPLETE_TRAINING_SESSION, options);
  const [cancel, { loading: cancelling }] = useMutation(CANCEL_TRAINING_SESSION, options);
  const [recordEffectiveness, { loading: evaluating }] = useMutation(
    RECORD_TRAINING_EFFECTIVENESS,
    options
  );

  const session = data?.trainingSessionById;
  useDynamicBreadcrumbs(['HR - Employees', 'Quality', 'Training', session?.title || 'Session']);
  usePageHelp(<TrainingSessionViewHelp />);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!session?._id) {
    return <Empty description="Training session not found" style={{ padding: '80px 0' }} />;
  }

  const status = session.status as TrainingSessionStatusValue;
  const isPlanned = status === TrainingSessionStatus.PLANNED;
  const isCompleted = status === TrainingSessionStatus.COMPLETED;
  const canEdit = isPlanned && canManageTraining;
  const attendees = (session.attendees ?? []).filter(
    (attendee): attendee is AttendeeRow => !!attendee?.personId
  );

  const openEffectiveness = (attendee: AttendeeRow) => {
    effectivenessForm.resetFields();
    effectivenessForm.setFieldsValue({
      rating: attendee.effectiveness?.rating ?? undefined,
      evaluatedOn: attendee.effectiveness?.evaluatedOn
        ? dayjs(Number(attendee.effectiveness.evaluatedOn))
        : dayjs().startOf('day'),
      remarks: attendee.effectiveness?.remarks ?? undefined,
    });
    setEffectivenessFor(attendee);
  };

  const handleEffectiveness = async () => {
    if (!effectivenessFor) return;
    let values: EffectivenessValues;
    try {
      values = await effectivenessForm.validateFields();
    } catch {
      return;
    }
    try {
      await recordEffectiveness({
        variables: {
          _id: session._id as string,
          personId: effectivenessFor.personId,
          rating: values.rating,
          evaluatedOn: toDateVariable(values.evaluatedOn),
          remarks: values.remarks || null,
        },
      });
      message.success('Effectiveness recorded', 2);
      setEffectivenessFor(null);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  const handleAdd = async (personId: string) => {
    setAddingId(personId);
    try {
      await addAttendees({ variables: { _id: session._id as string, personIds: [personId] } });
      message.success('Attendee added', 2);
    } catch (error) {
      message.error((error as Error).message, 5);
    } finally {
      setAddingId(null);
    }
  };

  const openComplete = () => {
    resultsForm.setFieldsValue({
      results: attendees.map(attendee => ({
        personId: attendee.personId,
        name: attendee.person?.sharedData?.name,
        attendance: TrainingAttendance.PRESENT,
        result: TrainingResult.PASS,
        score: null,
        remarks: '',
      })),
    });
    setShowComplete(true);
  };

  const handleComplete = async () => {
    let values: ResultValues;
    try {
      values = await resultsForm.validateFields();
    } catch {
      return;
    }
    try {
      await complete({
        variables: {
          _id: session._id as string,
          version: session.version as number,
          results: (values.results ?? []).map(row => ({
            personId: row.personId,
            attendance: row.attendance,
            result: row.attendance === TrainingAttendance.ABSENT ? TrainingResult.NOT_ASSESSED : row.result,
            score: row.score ?? null,
            remarks: row.remarks || null,
          })),
        },
      });
      message.success('Session completed', 2);
      setShowComplete(false);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  const handleCancel = async () => {
    const { cancellationReason } = cancelForm.getFieldsValue();
    try {
      await cancel({
        variables: { _id: session._id as string, cancellationReason: cancellationReason || null },
      });
      message.success('Session cancelled', 2);
      setShowCancel(false);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  const openEdit = () =>
    setEditTarget({
      mode: 'edit',
      _id: session._id as string,
      version: session.version,
      courseId: session.courseId,
      title: session.title,
      scheduledOn: session.scheduledOn,
      endsOn: session.endsOn,
      trainerPersonId: session.trainerPersonId,
      trainerDisplayName: session.trainer?.sharedData?.name,
      trainerName: session.trainerName,
      venue: session.venue,
      remarks: session.remarks,
    });

  const attendeeColumns = [
    {
      title: 'Employee',
      key: 'person',
      render: (_t: unknown, attendee: AttendeeRow) =>
        attendee.person?._id ? (
          <PersonName
            person={{
              _id: attendee.person._id,
              name: attendee.person.sharedData?.name ?? '',
              imageUrl: attendee.person.sharedData?.imageUrl ?? undefined,
              imageThumbnailUrl: attendee.person.sharedData?.imageThumbnailUrl ?? undefined,
            }}
            onPersonNameClicked={() =>
              history.push(
                `${paths.employeeEditFormPath(attendee.personId)}?default-active-tab=competence`
              )
            }
          />
        ) : null,
    },
    {
      title: 'Job',
      key: 'job',
      width: 160,
      render: (_t: unknown, attendee: AttendeeRow) => attendee.person?.employeeData?.job?.name ?? '',
    },
    ...(isCompleted
      ? [
          {
            title: 'Attendance',
            key: 'attendance',
            width: 110,
            render: (_t: unknown, attendee: AttendeeRow) =>
              TrainingAttendanceNames[attendee.attendance as TrainingAttendanceValue] ??
              attendee.attendance,
          },
          {
            title: 'Result',
            key: 'result',
            width: 120,
            render: (_t: unknown, attendee: AttendeeRow) => {
              const result = attendee.result as TrainingResultValue;
              let color: string | undefined;
              if (result === TrainingResult.PASS) color = 'green';
              else if (result === TrainingResult.FAIL) color = 'red';
              return <Tag color={color}>{TrainingResultNames[result] ?? attendee.result}</Tag>;
            },
          },
          { title: 'Score', dataIndex: 'score', key: 'score', width: 80 },
          { title: 'Remarks', dataIndex: 'remarks', key: 'remarks' },
          {
            title: 'Effectiveness',
            key: 'effectiveness',
            width: 190,
            render: (_t: unknown, attendee: AttendeeRow) => {
              if (attendee.attendance !== TrainingAttendance.PRESENT) return '-';
              const effectiveness = attendee.effectiveness;
              const text = effectiveness?.rating
                ? `${effectiveness.rating} - ${EFFECTIVENESS_RATING_LABELS[effectiveness.rating - 1] ?? ''}`
                : null;
              if (!canManageTraining) return text ?? '-';
              return (
                <Button
                  type="link"
                  style={{ padding: 0, height: 'auto' }}
                  onClick={() => openEffectiveness(attendee)}
                >
                  {text ?? 'Record'}
                </Button>
              );
            },
          },
        ]
      : []),
    ...(canEdit
      ? [
          {
            key: 'action',
            width: 60,
            render: (_t: unknown, attendee: AttendeeRow) => (
              <div className="list-actions-column">
                <Popconfirm
                  title="Remove this attendee?"
                  onConfirm={() =>
                    removeAttendee({
                      variables: { _id: session._id as string, personId: attendee.personId },
                    })
                      .then(() => message.success('Attendee removed', 2))
                      .catch((error: Error) => message.error(error.message, 5))
                  }
                  okText="Yes"
                  cancelText="No"
                >
                  <Tooltip title="Remove">
                    <DeleteOutlined className="list-actions-icon" />
                  </Tooltip>
                </Popconfirm>
              </div>
            ),
          },
        ]
      : []),
  ];

  const statusItems = [
    session.completedAt
      ? { key: 'completed', label: 'Completed On', children: formatQmsDate(session.completedAt) }
      : null,
    session.effectivenessDueDate
      ? {
          key: 'effectivenessDue',
          label: 'Effectiveness Due',
          children: formatQmsDate(session.effectivenessDueDate),
        }
      : null,
    session.cancelledAt
      ? { key: 'cancelled', label: 'Cancelled On', children: formatQmsDate(session.cancelledAt) }
      : null,
    session.cancellationReason
      ? { key: 'reason', label: 'Cancellation Reason', children: session.cancellationReason }
      : null,
  ].filter(Boolean) as Array<{ key: string; label: string; children: React.ReactNode }>;

  const gives = (session.course?.competencies ?? [])
    .map(competency =>
      competency?.competency?.name
        ? `${competency.competency.name} (${CompetencyLevelNames[competency.level ?? 1]})`
        : null
    )
    .filter(Boolean)
    .join(', ');

  const sections: CollapseProps['items'] = [
    {
      key: 'session',
      label: 'Session',
      children: (
        <Descriptions
          column={1}
          size="small"
          labelStyle={{ width: 180 }}
          items={[
            { key: 'course', label: 'Course', children: session.course?.title },
            { key: 'gives', label: 'Passing Gives', children: gives || '-' },
            { key: 'dates', label: 'Dates', children: formatSessionDates(session) },
            { key: 'trainer', label: 'Trainer', children: sessionTrainer(session) || '-' },
            { key: 'venue', label: 'Venue', children: session.venue || '-' },
            { key: 'remarks', label: 'Remarks', children: session.remarks || '-' },
            {
              key: 'status',
              label: 'Status',
              children: (
                <Tag color={TrainingSessionStatusColors[status]}>
                  {TrainingSessionStatusNames[status] ?? session.status}
                </Tag>
              ),
            },
            ...statusItems,
          ]}
        />
      ),
    },
    {
      key: 'attendees',
      label: `Attendees (${attendees.length})`,
      children: (
        <>
          <Table
            rowKey="personId"
            size="small"
            bordered
            pagination={false}
            dataSource={attendees}
            columns={attendeeColumns}
            locale={{ emptyText: 'No attendees yet' }}
          />
          {canEdit ? (
            <Button
              style={{ marginTop: 12 }}
              icon={<UserAddOutlined />}
              onClick={() => setShowPicker(true)}
            >
              Add Attendees
            </Button>
          ) : null}
        </>
      ),
    },
    {
      key: 'files',
      label: 'Files',
      children: (
        <HrFilesPanel
          ownerType={HrFileOwnerType.TRAINING_SESSION}
          ownerId={session._id as string}
          canManage={canManageTraining}
        />
      ),
    },
  ];

  return (
    <div className="visitor-form">
      {isPlanned && canManageTraining ? (
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
          message="When the session is over, complete it to record each attendee's result. Those present who pass get the course's competencies."
        />
      ) : null}
      <Collapse
        className="visitor-form-sections"
        defaultActiveKey={['session', 'attendees', 'files']}
        items={sections}
      />
      <Space style={{ marginTop: 16, width: '100%', justifyContent: 'flex-end' }}>
        <Button onClick={() => history.push(paths.trainingPath)}>Back</Button>
        {canEdit ? (
          <>
            <Button
              loading={cancelling}
              onClick={() => {
                cancelForm.resetFields();
                setShowCancel(true);
              }}
            >
              Cancel Session
            </Button>
            <Button onClick={openEdit}>Edit</Button>
            <Button type="primary" disabled={attendees.length === 0} onClick={openComplete}>
              Complete
            </Button>
          </>
        ) : null}
      </Space>
      <AuditInfo record={session} />

      <PersonPickerDrawer
        title="Add Attendees"
        open={showPicker}
        onClose={() => setShowPicker(false)}
        source={hrTrainingEmployeeSource}
        mode="multi"
        selectedIds={attendees.map(attendee => attendee.personId)}
        selectedLabel="Added"
        addingId={addingId}
        onPick={person => handleAdd(person._id)}
      />

      <SessionModal target={editTarget} onClose={() => setEditTarget(null)} />

      <Modal
        title="Complete Training Session"
        open={showComplete}
        width={900}
        okText="Complete"
        confirmLoading={completing}
        onOk={handleComplete}
        onCancel={() => setShowComplete(false)}
        forceRender
      >
        <Form form={resultsForm} layout="vertical" style={{ width: '100%' }}>
          <Form.List name="results">
            {fields => (
              <Table
                rowKey="key"
                size="small"
                bordered
                pagination={false}
                dataSource={fields}
                scroll={{ y: 420 }}
                columns={[
                  {
                    title: 'Employee',
                    key: 'name',
                    render: (_t: unknown, field) => resultsForm.getFieldValue(['results', field.name, 'name']),
                  },
                  {
                    title: 'Attendance',
                    key: 'attendance',
                    width: 130,
                    render: (_t: unknown, field) => (
                      <Form.Item name={[field.name, 'attendance']} noStyle>
                        <Select
                          style={{ width: '100%' }}
                          options={TRAINING_ATTENDANCES.map(value => ({
                            value,
                            label: TrainingAttendanceNames[value],
                          }))}
                        />
                      </Form.Item>
                    ),
                  },
                  {
                    title: 'Result',
                    key: 'result',
                    width: 150,
                    render: (_t: unknown, field) => (
                      <Form.Item
                        noStyle
                        shouldUpdate={(prev, next) =>
                          prev.results?.[field.name]?.attendance !==
                          next.results?.[field.name]?.attendance
                        }
                      >
                        {() =>
                          resultsForm.getFieldValue(['results', field.name, 'attendance']) ===
                          TrainingAttendance.ABSENT ? (
                            TrainingResultNames[TrainingResult.NOT_ASSESSED]
                          ) : (
                            <Form.Item name={[field.name, 'result']} noStyle>
                              <Select
                                style={{ width: '100%' }}
                                options={TRAINING_RESULTS.map(value => ({
                                  value,
                                  label: TrainingResultNames[value],
                                }))}
                              />
                            </Form.Item>
                          )
                        }
                      </Form.Item>
                    ),
                  },
                  {
                    title: 'Score',
                    key: 'score',
                    width: 100,
                    render: (_t: unknown, field) => (
                      <Form.Item name={[field.name, 'score']} noStyle>
                        <InputNumber min={0} max={1000} style={{ width: '100%' }} />
                      </Form.Item>
                    ),
                  },
                  {
                    title: 'Remarks',
                    key: 'remarks',
                    width: 240,
                    render: (_t: unknown, field) => (
                      <Form.Item name={[field.name, 'remarks']} noStyle>
                        <Input />
                      </Form.Item>
                    ),
                  },
                ]}
              />
            )}
          </Form.List>
        </Form>
      </Modal>

      <Modal
        title="Cancel Training Session"
        open={showCancel}
        okText="Cancel Session"
        okButtonProps={{ danger: true }}
        cancelText="Back"
        confirmLoading={cancelling}
        onOk={handleCancel}
        onCancel={() => setShowCancel(false)}
        forceRender
      >
        <Form form={cancelForm} layout="vertical" style={{ width: '100%' }}>
          <Form.Item name="cancellationReason" label="Reason (optional)">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`Training Effectiveness: ${effectivenessFor?.person?.sharedData?.name ?? ''}`}
        open={!!effectivenessFor}
        okText="Save"
        confirmLoading={evaluating}
        onOk={handleEffectiveness}
        onCancel={() => setEffectivenessFor(null)}
        forceRender
      >
        <Form form={effectivenessForm} layout="vertical" style={{ width: '100%' }}>
          <Form.Item
            name="rating"
            label="How well did the training work?"
            rules={[{ required: true, message: 'Please choose a rating.' }]}
          >
            <Select
              options={EFFECTIVENESS_RATING_LABELS.map((label, index) => ({
                value: index + 1,
                label: `${index + 1} - ${label}`,
              }))}
            />
          </Form.Item>
          <Form.Item
            name="evaluatedOn"
            label="Evaluated On"
            rules={[{ required: true, message: 'Please enter the date.' }]}
          >
            <DatePicker format="DD MMM YYYY" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="remarks" label="Remarks">
            <Input.TextArea rows={3} placeholder="e.g. What changed in their work since the training" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default SessionView;
