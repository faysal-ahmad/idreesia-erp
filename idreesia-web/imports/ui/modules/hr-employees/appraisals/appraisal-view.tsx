import React, { useEffect, useState } from 'react';
import { type RouteComponentProps } from 'react-router';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import {
  Alert,
  Button,
  Collapse,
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
  type CollapseProps,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import {
  AppraisalStatus,
  AppraisalTypeNames,
  HrFileOwnerType,
  type AppraisalTypeValue,
} from 'meteor/idreesia-common/constants/hr/qms';
import type { AppraisalByIdQuery } from 'meteor/idreesia-common/types/client-operations';
import {
  PersonPickerField,
  type PickedPerson,
} from '/imports/ui/modules/helpers/controls';
import { HrEmployeesSubModulePaths as paths } from '/imports/ui/modules/hr-employees';
import AuditInfo from '/imports/ui/modules/common/audit-info/audit-info';
import { usePageHelp } from '/imports/ui/modules/common/page-help';

import HrFilesPanel from '../common/qms/files-panel';
import {
  formatQmsDate,
  fromDateValue,
  toDateVariable,
  useQmsAccess,
} from '../common/qms/qms-display';
import { ALL_TRAINING_COURSES } from '../training/gql';
import AppraisalStatusTag, {
  describeOverallRating,
  formatOverallRating,
} from './appraisal-status-tag';
import {
  APPRAISAL_BY_ID,
  APPRAISAL_REFETCH_QUERIES,
  CANCEL_APPRAISAL,
  CLOSE_APPRAISAL,
  RECORD_APPRAISAL_ACKNOWLEDGEMENT,
  RETURN_APPRAISAL,
  REVIEW_APPRAISAL,
  SUBMIT_APPRAISAL,
  UPDATE_APPRAISAL,
  appraisalReviewerSource,
} from './gql';
import AppraisalViewHelp from './appraisal-view-help';

type Props = RouteComponentProps<{ appraisalId: string }>;
type Appraisal = NonNullable<AppraisalByIdQuery['appraisalById']>;
type RatingRow = NonNullable<NonNullable<Appraisal['ratings']>[number]> & { criterionId: string };

interface DraftValues {
  periodFrom: Dayjs;
  periodTo: Dayjs;
  reviewer?: PickedPerson | null;
  ratings: Array<{ criterionId: string; rating?: number | null; comments?: string }>;
  strengths?: string;
  improvements?: string;
  recommendedCourseIds?: string[];
}

// The modal for a workflow step that takes a date and/or some text.
type StepKind = 'return' | 'review' | 'acknowledge' | 'cancel';

const STEP_TITLES: Record<StepKind, string> = {
  return: 'Return to Draft',
  review: 'Review Appraisal',
  acknowledge: 'Record Acknowledgement',
  cancel: 'Cancel Appraisal',
};

const formItemLayout = {
  labelCol: { span: 5 },
  wrapperCol: { span: 19 },
};

/** One appraisal: the ratings, the notes, and its workflow. */
const AppraisalView = ({ match, history }: Props) => {
  const { appraisalId } = match.params;
  const { canManageAppraisals, canReviewAppraisals } = useQmsAccess();
  const [draftForm] = Form.useForm<DraftValues>();
  const [stepForm] = Form.useForm<{ text?: string; date?: Dayjs }>();
  const [step, setStep] = useState<StepKind | null>(null);

  const { data, loading } = useQuery(APPRAISAL_BY_ID, { variables: { _id: appraisalId } });
  const { data: coursesData } = useQuery(ALL_TRAINING_COURSES, { skip: !canManageAppraisals });
  const options = { refetchQueries: APPRAISAL_REFETCH_QUERIES };
  const [updateAppraisal, { loading: saving }] = useMutation(UPDATE_APPRAISAL, options);
  const [submitAppraisal, { loading: submitting }] = useMutation(SUBMIT_APPRAISAL, options);
  const [returnAppraisal, { loading: returning }] = useMutation(RETURN_APPRAISAL, options);
  const [reviewAppraisal, { loading: reviewing }] = useMutation(REVIEW_APPRAISAL, options);
  const [recordAcknowledgement, { loading: acknowledging }] = useMutation(
    RECORD_APPRAISAL_ACKNOWLEDGEMENT,
    options
  );
  const [closeAppraisal] = useMutation(CLOSE_APPRAISAL, options);
  const [cancelAppraisal, { loading: cancelling }] = useMutation(CANCEL_APPRAISAL, options);

  const appraisal = data?.appraisalById;
  const personName = appraisal?.person?.sharedData?.name ?? '';
  useDynamicBreadcrumbs([
    'HR - Employees',
    'Quality',
    'Appraisals',
    personName ? `${personName}, ${appraisal?.templateName ?? ''}` : 'Appraisal',
  ]);
  usePageHelp(<AppraisalViewHelp />);

  const status = appraisal?.status;
  const canEdit = canManageAppraisals && status === AppraisalStatus.DRAFT;

  // Load the saved values into the form each time the appraisal changes.
  useEffect(() => {
    if (!appraisal?._id) return;
    draftForm.setFieldsValue({
      periodFrom: fromDateValue(appraisal.periodFrom),
      periodTo: fromDateValue(appraisal.periodTo),
      reviewer: appraisal.reviewerPersonId
        ? {
            _id: appraisal.reviewerPersonId,
            name: appraisal.reviewer?.sharedData?.name ?? '',
          }
        : null,
      ratings: (appraisal.ratings ?? []).map(item => ({
        criterionId: item?.criterionId ?? '',
        rating: item?.rating ?? null,
        comments: item?.comments ?? '',
      })),
      strengths: appraisal.strengths ?? '',
      improvements: appraisal.improvements ?? '',
      recommendedCourseIds: (appraisal.recommendedCourseIds ?? []).filter(Boolean) as string[],
    });
  }, [appraisal?._id, appraisal?.version, draftForm]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!appraisal?._id) {
    return <Empty description="Appraisal not found" style={{ padding: '80px 0' }} />;
  }

  const ratingLabels = (appraisal.ratingLabels ?? []).map(label => label ?? '');
  const ratings = (appraisal.ratings ?? []).filter(
    (item): item is RatingRow => !!item?.criterionId
  );
  const isFinished = status === AppraisalStatus.CLOSED || status === AppraisalStatus.CANCELLED;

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

  /** Saves the draft; false when the form is invalid or the save failed. */
  const saveDraft = async (success: string | null) => {
    let values: DraftValues;
    try {
      values = await draftForm.validateFields();
    } catch {
      return false;
    }
    const promise = updateAppraisal({
      variables: {
        _id: appraisalId,
        version: appraisal.version as number,
        periodFrom: toDateVariable(values.periodFrom) as string,
        periodTo: toDateVariable(values.periodTo) as string,
        reviewerPersonId: values.reviewer?._id ?? null,
        ratings: (values.ratings ?? []).map(item => ({
          criterionId: item.criterionId,
          rating: item.rating ?? null,
          comments: item.comments || null,
        })),
        strengths: values.strengths || null,
        improvements: values.improvements || null,
        recommendedCourseIds: values.recommendedCourseIds ?? [],
      },
    });
    if (success) return run(promise, success);
    try {
      await promise;
      return true;
    } catch (error) {
      message.error((error as Error).message, 5);
      return false;
    }
  };

  const handleSubmit = async () => {
    if (!(await saveDraft(null))) return;
    await run(submitAppraisal({ variables: { _id: appraisalId } }), 'Appraisal submitted for review');
  };

  const openStep = (kind: StepKind) => {
    stepForm.resetFields();
    if (kind === 'acknowledge') stepForm.setFieldsValue({ date: dayjs().startOf('day') });
    setStep(kind);
  };

  const handleStep = async () => {
    let values: { text?: string; date?: Dayjs };
    try {
      values = await stepForm.validateFields();
    } catch {
      return;
    }
    const text = values.text || null;
    let done = false;
    if (step === 'return') {
      done = await run(
        returnAppraisal({ variables: { _id: appraisalId, returnReason: text ?? '' } }),
        'Appraisal returned to draft'
      );
    } else if (step === 'review') {
      done = await run(
        reviewAppraisal({ variables: { _id: appraisalId, reviewerComments: text } }),
        'Appraisal reviewed'
      );
    } else if (step === 'acknowledge') {
      done = await run(
        recordAcknowledgement({
          variables: {
            _id: appraisalId,
            acknowledgedOn: toDateVariable(values.date),
            employeeComments: text,
          },
        }),
        'Acknowledgement recorded'
      );
    } else if (step === 'cancel') {
      done = await run(
        cancelAppraisal({ variables: { _id: appraisalId, cancellationReason: text } }),
        'Appraisal cancelled'
      );
    }
    if (done) setStep(null);
  };

  const ratingColumns = [
    {
      title: 'Criterion',
      key: 'title',
      render: (_t: unknown, row: RatingRow) => (
        <>
          <div>
            {row.title}
            {row.weight != null && row.weight !== 1 ? (
              <Tag style={{ marginLeft: 8 }}>Weight {row.weight}</Tag>
            ) : null}
          </div>
          {row.description ? (
            <div style={{ color: 'rgba(0, 0, 0, 0.45)', fontSize: 12 }}>{row.description}</div>
          ) : null}
        </>
      ),
    },
    {
      title: 'Rating',
      key: 'rating',
      width: 260,
      render: (_t: unknown, row: RatingRow, index: number) => {
        if (!canEdit) {
          return row.rating != null ? `${row.rating} - ${ratingLabels[row.rating - 1] ?? ''}` : '-';
        }
        return (
          <>
            <Form.Item name={['ratings', index, 'criterionId']} hidden>
              <Input />
            </Form.Item>
            <Form.Item name={['ratings', index, 'rating']} style={{ marginBottom: 0 }}>
              <Select
                allowClear
                placeholder="Not rated"
                options={ratingLabels.map((label, labelIndex) => ({
                  value: labelIndex + 1,
                  label: `${labelIndex + 1} - ${label}`,
                }))}
              />
            </Form.Item>
          </>
        );
      },
    },
    {
      title: 'Comments',
      key: 'comments',
      width: 360,
      render: (_t: unknown, row: RatingRow, index: number) =>
        canEdit ? (
          <Form.Item name={['ratings', index, 'comments']} style={{ marginBottom: 0 }}>
            <Input.TextArea autoSize={{ minRows: 1, maxRows: 4 }} />
          </Form.Item>
        ) : (
          row.comments || '-'
        ),
    },
  ];

  const courseOptions = (coursesData?.allTrainingCourses ?? [])
    .filter(course => course?._id && course.isActive)
    .map(course => ({ value: course?._id as string, label: course?.title }));

  const sections: CollapseProps['items'] = [
    {
      key: 'appraisal',
      label: 'Appraisal',
      children: (
        <Descriptions
          column={1}
          size="small"
          labelStyle={{ width: 180 }}
          items={[
            {
              key: 'employee',
              label: 'Employee',
              children: (
                <Button
                  type="link"
                  style={{ padding: 0, height: 'auto' }}
                  onClick={() =>
                    history.push(
                      `${paths.employeeEditFormPath(appraisal.personId as string)}?default-active-tab=competence`
                    )
                  }
                >
                  {personName}
                </Button>
              ),
            },
            { key: 'job', label: 'Job', children: appraisal.person?.employeeData?.job?.name || '-' },
            { key: 'template', label: 'Template', children: appraisal.templateName },
            {
              key: 'type',
              label: 'Type',
              children: AppraisalTypeNames[appraisal.type as AppraisalTypeValue] ?? appraisal.type,
            },
            ...(canEdit
              ? []
              : [
                  {
                    key: 'period',
                    label: 'Period',
                    children: `${formatQmsDate(appraisal.periodFrom)} - ${formatQmsDate(appraisal.periodTo)}`,
                  },
                  {
                    key: 'reviewer',
                    label: 'Reviewer',
                    children: appraisal.reviewer?.sharedData?.name || '-',
                  },
                ]),
            {
              key: 'overall',
              label: 'Overall Rating',
              children:
                appraisal.overallRating != null
                  ? `${formatOverallRating(appraisal.overallRating)} (${describeOverallRating(
                      appraisal.overallRating,
                      ratingLabels
                    )})`
                  : 'Worked out when submitted',
            },
            { key: 'status', label: 'Status', children: <AppraisalStatusTag status={status} /> },
            ...(appraisal.submittedAt
              ? [{ key: 'submitted', label: 'Submitted', children: formatQmsDate(appraisal.submittedAt) }]
              : []),
            ...(appraisal.reviewedAt
              ? [
                  { key: 'reviewed', label: 'Reviewed', children: formatQmsDate(appraisal.reviewedAt) },
                  {
                    key: 'reviewerComments',
                    label: 'Reviewer Comments',
                    children: appraisal.reviewerComments || '-',
                  },
                ]
              : []),
            ...(appraisal.acknowledgedAt
              ? [
                  {
                    key: 'acknowledged',
                    label: 'Employee Acknowledged',
                    children: formatQmsDate(appraisal.acknowledgedAt),
                  },
                  {
                    key: 'employeeComments',
                    label: 'Employee Comments',
                    children: appraisal.employeeComments || '-',
                  },
                ]
              : []),
            ...(appraisal.closedAt
              ? [{ key: 'closed', label: 'Closed', children: formatQmsDate(appraisal.closedAt) }]
              : []),
            ...(appraisal.cancelledAt
              ? [
                  { key: 'cancelled', label: 'Cancelled', children: formatQmsDate(appraisal.cancelledAt) },
                  {
                    key: 'cancellationReason',
                    label: 'Reason',
                    children: appraisal.cancellationReason || '-',
                  },
                ]
              : []),
          ]}
        />
      ),
    },
    ...(canEdit
      ? [
          {
            key: 'details',
            label: 'Period and Reviewer',
            children: (
              <>
                <Form.Item
                  name="periodFrom"
                  label="Period From"
                  rules={[{ required: true, message: 'Please enter the start of the period.' }]}
                  {...formItemLayout}
                >
                  <DatePicker format="DD MMM YYYY" style={{ width: 220 }} />
                </Form.Item>
                <Form.Item
                  name="periodTo"
                  label="Period To"
                  rules={[{ required: true, message: 'Please enter the end of the period.' }]}
                  {...formItemLayout}
                >
                  <DatePicker format="DD MMM YYYY" style={{ width: 220 }} />
                </Form.Item>
                <PersonPickerField
                  fieldName="reviewer"
                  fieldLabel="Reviewer"
                  source={appraisalReviewerSource}
                  drawerTitle="Select the reviewer"
                  fieldLayout={formItemLayout}
                />
              </>
            ),
          },
        ]
      : []),
    {
      key: 'ratings',
      label: 'Ratings',
      children: (
        <Table
          rowKey="criterionId"
          size="small"
          bordered
          pagination={false}
          dataSource={ratings}
          columns={ratingColumns}
        />
      ),
    },
    {
      key: 'notes',
      label: 'Strengths and Development',
      children: canEdit ? (
        <>
          <Form.Item name="strengths" label="Strengths" {...formItemLayout}>
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="improvements" label="To Improve" {...formItemLayout}>
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item
            name="recommendedCourseIds"
            label="Recommended Training"
            extra="Once reviewed, the employee shows under these courses in the training needs."
            {...formItemLayout}
          >
            <Select mode="multiple" allowClear optionFilterProp="label" options={courseOptions} />
          </Form.Item>
        </>
      ) : (
        <Descriptions
          column={1}
          size="small"
          labelStyle={{ width: 180 }}
          items={[
            { key: 'strengths', label: 'Strengths', children: appraisal.strengths || '-' },
            { key: 'improvements', label: 'To Improve', children: appraisal.improvements || '-' },
            {
              key: 'courses',
              label: 'Recommended Training',
              children: (appraisal.recommendedCourses ?? []).length ? (
                <Space size={[4, 4]} wrap>
                  {(appraisal.recommendedCourses ?? []).map(course => (
                    <Tag key={course?._id}>{course?.title}</Tag>
                  ))}
                </Space>
              ) : (
                '-'
              ),
            },
          ]}
        />
      ),
    },
    {
      key: 'files',
      label: `Files (${appraisal.fileCount ?? 0})`,
      children: (
        <HrFilesPanel
          ownerType={HrFileOwnerType.APPRAISAL}
          ownerId={appraisalId}
          canManage={canManageAppraisals && !isFinished}
          refetchQueries={['appraisalById']}
        />
      ),
    },
  ];

  return (
    <div className="visitor-form">
      {status === AppraisalStatus.DRAFT && appraisal.returnReason ? (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          message={`Returned on ${formatQmsDate(appraisal.returnedAt)}: ${appraisal.returnReason}`}
        />
      ) : null}
      <Form form={draftForm} layout="horizontal" style={{ width: '100%' }}>
        <Collapse
          className="visitor-form-sections"
          defaultActiveKey={['appraisal', 'details', 'ratings', 'notes', 'files']}
          items={sections}
        />
      </Form>
      <Space style={{ marginTop: 16, width: '100%', justifyContent: 'flex-end' }}>
        <Button onClick={() => history.push(paths.appraisalsPath)}>Back</Button>
        {canManageAppraisals && !isFinished ? (
          <Button onClick={() => openStep('cancel')}>Cancel Appraisal</Button>
        ) : null}
        {canEdit ? (
          <Button loading={saving} onClick={() => saveDraft('Appraisal saved')}>
            Save
          </Button>
        ) : null}
        {canEdit ? (
          <Popconfirm
            title="Save and submit this appraisal for review?"
            okText="Yes"
            cancelText="No"
            onConfirm={handleSubmit}
          >
            <Button type="primary" loading={submitting}>
              Submit
            </Button>
          </Popconfirm>
        ) : null}
        {canReviewAppraisals && status === AppraisalStatus.SUBMITTED ? (
          <>
            <Button onClick={() => openStep('return')}>Return to Draft</Button>
            <Button type="primary" onClick={() => openStep('review')}>
              Review
            </Button>
          </>
        ) : null}
        {canManageAppraisals && status === AppraisalStatus.REVIEWED ? (
          <Button type="primary" onClick={() => openStep('acknowledge')}>
            Record Acknowledgement
          </Button>
        ) : null}
        {canReviewAppraisals && status === AppraisalStatus.ACKNOWLEDGED ? (
          <Popconfirm
            title="Close this appraisal?"
            okText="Yes"
            cancelText="No"
            onConfirm={() => run(closeAppraisal({ variables: { _id: appraisalId } }), 'Appraisal closed')}
          >
            <Button type="primary">Close</Button>
          </Popconfirm>
        ) : null}
      </Space>
      <AuditInfo record={appraisal} />

      <Modal
        title={step ? STEP_TITLES[step] : ''}
        open={!!step}
        okText="Save"
        confirmLoading={returning || reviewing || acknowledging || cancelling}
        onOk={handleStep}
        onCancel={() => setStep(null)}
        forceRender
      >
        <Form form={stepForm} layout="vertical" style={{ width: '100%' }}>
          {step === 'acknowledge' ? (
            <Form.Item
              name="date"
              label="The employee saw it on"
              rules={[{ required: true, message: 'Please enter the date.' }]}
            >
              <DatePicker format="DD MMM YYYY" style={{ width: '100%' }} />
            </Form.Item>
          ) : null}
          <Form.Item
            name="text"
            label={
              {
                return: 'What needs changing',
                review: 'Reviewer comments',
                acknowledge: "The employee's comments",
                cancel: 'Reason',
              }[step ?? 'review']
            }
            rules={
              step === 'return' ? [{ required: true, message: 'Please give the reason.' }] : []
            }
          >
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AppraisalView;
