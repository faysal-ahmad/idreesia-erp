import React, { useEffect, useState } from 'react';
import { useHistory } from 'react-router';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation } from '@apollo/client/react';
import {
  Alert,
  Button,
  DatePicker,
  Descriptions,
  Form,
  Input,
  Modal,
  Popconfirm,
  Space,
  Tag,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  HrDocumentRevisionStatus,
  HrDocumentRevisionStatusColors,
  HrDocumentRevisionStatusNames,
  HrFileOwnerType,
  type HrDocumentRevisionStatusValue,
} from 'meteor/idreesia-common/constants/hr/qms';
import type { HrDocumentByIdQuery } from 'meteor/idreesia-common/types/client-operations';
import { HrEmployeesSubModulePaths as paths } from '/imports/ui/modules/hr-employees';

import HrFilesPanel from '../common/qms/files-panel';
import { formatQmsDate, toDateVariable, useQmsAccess } from '../common/qms/qms-display';
import {
  APPROVE_HR_DOCUMENT_REVISION,
  DOCUMENT_REFETCH_QUERIES,
  RETURN_HR_DOCUMENT_REVISION,
  SUBMIT_HR_DOCUMENT_REVISION,
  UPDATE_HR_DOCUMENT_REVISION,
  WITHDRAW_HR_DOCUMENT_REVISION,
} from './gql';

export type RevisionRow = NonNullable<
  NonNullable<NonNullable<HrDocumentByIdQuery['hrDocumentById']>['revisions']>[number]
> & { _id: string };

interface Props {
  revision: RevisionRow | null;
  documentNo?: string | null;
  // An obsolete document's revisions can't move on.
  isDocumentActive: boolean;
  onClose(): void;
}

/** One revision: its text, its files and the actions its status allows. */
const RevisionModal = ({ revision, documentNo, isDocumentActive, onClose }: Props) => {
  const history = useHistory();
  const { canManageDocuments, canApproveDocuments } = useQmsAccess();
  const [summary, setSummary] = useState('');
  const [returnOpen, setReturnOpen] = useState(false);
  const [approveOpen, setApproveOpen] = useState(false);
  const [returnForm] = Form.useForm<{ returnReason: string }>();
  const [approveForm] = Form.useForm<{ effectiveDate: Dayjs }>();
  const options = { refetchQueries: DOCUMENT_REFETCH_QUERIES };
  const [updateRevision, { loading: saving }] = useMutation(UPDATE_HR_DOCUMENT_REVISION, options);
  const [submitRevision, { loading: submitting }] = useMutation(SUBMIT_HR_DOCUMENT_REVISION, options);
  const [withdrawRevision, { loading: withdrawing }] = useMutation(
    WITHDRAW_HR_DOCUMENT_REVISION,
    options
  );
  const [returnRevision, { loading: returning }] = useMutation(RETURN_HR_DOCUMENT_REVISION, options);
  const [approveRevision, { loading: approving }] = useMutation(
    APPROVE_HR_DOCUMENT_REVISION,
    options
  );

  useEffect(() => {
    setSummary(revision?.changeSummary ?? '');
  }, [revision?._id, revision?.changeSummary]);

  if (!revision) return null;

  const status = revision.status as HrDocumentRevisionStatusValue;
  const isDraft = status === HrDocumentRevisionStatus.DRAFT;
  const isSubmitted = status === HrDocumentRevisionStatus.SUBMITTED;
  const canEditDraft = isDraft && canManageDocuments && isDocumentActive;
  const variables = { _id: revision._id };

  const run = async (promise: Promise<unknown>, success: string, close = false) => {
    try {
      await promise;
      message.success(success, 2);
      if (close) onClose();
      return true;
    } catch (error) {
      message.error((error as Error).message, 5);
      return false;
    }
  };

  const handleReturn = async () => {
    let values: { returnReason: string };
    try {
      values = await returnForm.validateFields();
    } catch {
      return;
    }
    if (
      await run(
        returnRevision({ variables: { ...variables, returnReason: values.returnReason } }),
        'Revision returned to draft'
      )
    ) {
      setReturnOpen(false);
    }
  };

  const handleApprove = async () => {
    let values: { effectiveDate: Dayjs };
    try {
      values = await approveForm.validateFields();
    } catch {
      return;
    }
    if (
      await run(
        approveRevision({
          variables: { ...variables, effectiveDate: toDateVariable(values.effectiveDate) },
        }),
        'Revision approved',
        true
      )
    ) {
      setApproveOpen(false);
    }
  };

  const items = [
    {
      key: 'status',
      label: 'Status',
      children: (
        <Tag color={HrDocumentRevisionStatusColors[status]}>
          {HrDocumentRevisionStatusNames[status] ?? revision.status}
        </Tag>
      ),
    },
    revision.submittedAt
      ? { key: 'submitted', label: 'Submitted On', children: formatQmsDate(revision.submittedAt) }
      : null,
    revision.approvedAt
      ? { key: 'approved', label: 'Approved On', children: formatQmsDate(revision.approvedAt) }
      : null,
    revision.effectiveDate
      ? { key: 'effective', label: 'Effective From', children: formatQmsDate(revision.effectiveDate) }
      : null,
    revision.supersededAt
      ? { key: 'superseded', label: 'Superseded On', children: formatQmsDate(revision.supersededAt) }
      : null,
    revision.withdrawnAt
      ? { key: 'withdrawn', label: 'Withdrawn On', children: formatQmsDate(revision.withdrawnAt) }
      : null,
    canEditDraft
      ? null
      : { key: 'summary', label: 'Changes', children: revision.changeSummary || '-' },
  ].filter(Boolean) as Array<{ key: string; label: string; children: React.ReactNode }>;

  const footer = (
    <Space>
      <Button onClick={onClose}>Close</Button>
      {(isDraft || isSubmitted) && canManageDocuments ? (
        <Popconfirm
          title="Withdraw this revision?"
          okText="Withdraw"
          cancelText="No"
          onConfirm={() => run(withdrawRevision({ variables }), 'Revision withdrawn', true)}
        >
          <Button loading={withdrawing}>Withdraw</Button>
        </Popconfirm>
      ) : null}
      {canEditDraft ? (
        <Popconfirm
          title="Submit this revision for approval? Its text and files can't change after this."
          okText="Submit"
          cancelText="No"
          onConfirm={() => run(submitRevision({ variables }), 'Revision submitted')}
        >
          <Button type="primary" loading={submitting}>
            Submit for Approval
          </Button>
        </Popconfirm>
      ) : null}
      {isSubmitted && canApproveDocuments && isDocumentActive ? (
        <>
          <Button
            danger
            loading={returning}
            onClick={() => {
              returnForm.resetFields();
              setReturnOpen(true);
            }}
          >
            Return
          </Button>
          <Button
            type="primary"
            loading={approving}
            onClick={() => {
              approveForm.setFieldsValue({ effectiveDate: dayjs().startOf('day') });
              setApproveOpen(true);
            }}
          >
            Approve
          </Button>
        </>
      ) : null}
    </Space>
  );

  return (
    <Modal
      title={`${documentNo ?? 'Document'} · Revision ${revision.revisionNo}`}
      open={!!revision}
      width={760}
      footer={footer}
      onCancel={onClose}
      destroyOnHidden
    >
      {isDraft && revision.returnReason ? (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 12 }}
          message={`Returned on ${formatQmsDate(revision.returnedAt)}: ${revision.returnReason}`}
        />
      ) : null}
      <Descriptions column={1} size="small" labelStyle={{ width: 160 }} items={items} />
      {canEditDraft ? (
        <div style={{ marginTop: 12 }}>
          <div style={{ marginBottom: 4 }}>What changed</div>
          <Input.TextArea rows={2} value={summary} onChange={event => setSummary(event.target.value)} />
          <Button
            size="small"
            style={{ marginTop: 8 }}
            loading={saving}
            disabled={summary === (revision.changeSummary ?? '')}
            onClick={() =>
              run(updateRevision({ variables: { ...variables, changeSummary: summary || null } }), 'Saved')
            }
          >
            Save
          </Button>
        </div>
      ) : null}
      <div style={{ margin: '16px 0 8px', fontWeight: 600 }}>Text</div>
      <Space>
        <span>{revision.hasContent ? 'Written' : 'None yet'}</span>
        {canEditDraft || revision.hasContent ? (
          <Button
            size="small"
            onClick={() => history.push(paths.hrDocumentRevisionPath(revision.documentId ?? '', revision._id))}
          >
            {canEditDraft ? 'Edit Text' : 'Read'}
          </Button>
        ) : null}
      </Space>
      <div style={{ margin: '16px 0 8px', fontWeight: 600 }}>Files</div>
      <HrFilesPanel
        ownerType={HrFileOwnerType.DOCUMENT_REVISION}
        ownerId={revision._id}
        canManage={canEditDraft}
        refetchQueries={['hrDocumentById']}
      />

      <Modal
        title="Return Revision"
        open={returnOpen}
        okText="Return to Draft"
        okButtonProps={{ danger: true }}
        confirmLoading={returning}
        onOk={handleReturn}
        onCancel={() => setReturnOpen(false)}
        forceRender
      >
        <Form form={returnForm} layout="vertical" style={{ width: '100%' }}>
          <Form.Item
            name="returnReason"
            label="What needs changing"
            rules={[{ required: true, message: 'Please say what needs changing.' }]}
          >
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Approve Revision"
        open={approveOpen}
        okText="Approve"
        confirmLoading={approving}
        onOk={handleApprove}
        onCancel={() => setApproveOpen(false)}
        forceRender
      >
        <Form form={approveForm} layout="vertical" style={{ width: '100%' }}>
          <Form.Item
            name="effectiveDate"
            label="Effective From"
            extra="It becomes the current revision. Everyone it applies to will need to acknowledge it again."
            rules={[{ required: true, message: 'Please enter the date.' }]}
          >
            <DatePicker format="DD MMM YYYY" style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </Modal>
  );
};

export default RevisionModal;
