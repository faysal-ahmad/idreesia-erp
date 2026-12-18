import React, { useState } from 'react';
import { type RouteComponentProps } from 'react-router';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import {
  DeleteOutlined,
  PlusOutlined,
  SendOutlined,
  StopOutlined,
  WarningOutlined,
} from '@ant-design/icons';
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
  Space,
  Spin,
  Table,
  Tag,
  Tabs,
  Tooltip,
  type CollapseProps,
  type TabsProps,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useDynamicBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import {
  KarkunDocumentCategoryNames,
  KarkunDocumentRevisionStatus,
  KarkunDocumentRevisionStatusColors,
  KarkunDocumentRevisionStatusNames,
  KarkunDocumentStatus,
  KarkunDocumentStatusColors,
  KarkunDocumentStatusNames,
  OPEN_KARKUN_DOCUMENT_REVISION_STATUSES,
  type KarkunDocumentCategoryValue,
  type KarkunDocumentRevisionStatusValue,
  KarkunDocumentTargetType,
  type KarkunDocumentStatusValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import type {
  HrKarkunDocumentAcknowledgementStatusQuery,
  HrKarkunDocumentByIdQuery,
} from 'meteor/idreesia-common/types/client-operations';
import { PersonName } from '/imports/ui/modules/helpers/controls';
import { HrKarkunsSubModulePaths as paths } from '/imports/ui/modules/hr-karkuns';
import AuditInfo from '/imports/ui/modules/common/audit-info/audit-info';
import { usePageHelp } from '/imports/ui/modules/common/page-help';

import {
  formatQmsDate,
  karkunDutyNames,
  toDateVariable,
  useKarkunQmsAccess,
} from '../common/qms/qms-display';
import KarkunAssignmentsModal from './assignments-modal';
import KarkunDocumentModal, { type KarkunDocumentModalTarget } from './document-modal';
import {
  CREATE_HR_KARKUN_DOCUMENT_REVISION,
  KARKUN_DOCUMENT_REFETCH_QUERIES,
  HR_KARKUN_DOCUMENT_ACKNOWLEDGEMENT_STATUS,
  HR_KARKUN_DOCUMENT_BY_ID,
  MARK_HR_KARKUN_DOCUMENT_OBSOLETE,
  REACTIVATE_HR_KARKUN_DOCUMENT,
  RECORD_HR_KARKUN_DOCUMENT_ACKNOWLEDGEMENTS,
  RECORD_HR_KARKUN_DOCUMENT_REVIEW,
  REMOVE_HR_KARKUN_DOCUMENT_ACKNOWLEDGEMENT,
  SUBMIT_HR_KARKUN_DOCUMENT_REVISION,
  WITHDRAW_HR_KARKUN_DOCUMENT_REVISION,
} from './gql';
import { formatAcknowledged } from './list';
import KarkunDocumentViewHelp from './document-view-help';

type Props = RouteComponentProps<{ documentId: string }>;
type AudienceRow = NonNullable<
  NonNullable<HrKarkunDocumentAcknowledgementStatusQuery['hrKarkunDocumentAcknowledgementStatus']>[number]
> & { personId: string };

type RevisionRow = NonNullable<
  NonNullable<NonNullable<HrKarkunDocumentByIdQuery['hrKarkunDocumentById']>['revisions']>[number]
> & { _id: string };
type AssignmentRow = NonNullable<
  NonNullable<NonNullable<HrKarkunDocumentByIdQuery['hrKarkunDocumentById']>['assignments']>[number]
> & { targetId: string };

const renderTargets = (targets: AssignmentRow[]) =>
  targets.length ? (
    <Space size={[4, 4]} wrap>
      {targets.map(target => (
        <Tag key={target.targetId}>{target.targetName}</Tag>
      ))}
    </Space>
  ) : (
    '-'
  );

const TAB_DOCUMENT = 'document';
const TAB_REVISIONS = 'revisions';
const TAB_ACKNOWLEDGEMENTS = 'acknowledgements';
const TAB_KEYS = [TAB_DOCUMENT, TAB_REVISIONS, TAB_ACKNOWLEDGEMENTS];

const describeInterval = (months?: number | null) => {
  if (!months) return '-';
  if (months % 12 === 0) return months === 12 ? 'Every year' : `Every ${months / 12} years`;
  return months === 1 ? 'Every month' : `Every ${months} months`;
};

/** One karkun controlled document: its revisions, who it applies to, and acknowledgements. */
const KarkunDocumentView = ({ match, history, location }: Props) => {
  const { documentId } = match.params;
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: ['default-active-tab'],
    paramDefaultValues: { 'default-active-tab': TAB_DOCUMENT },
  });
  const requestedTab = String(queryParams['default-active-tab'] || TAB_DOCUMENT);
  const activeTab = TAB_KEYS.includes(requestedTab) ? requestedTab : TAB_DOCUMENT;
  const { canManageDocuments, canApproveDocuments } = useKarkunQmsAccess();
  const [documentTarget, setDocumentTarget] = useState<KarkunDocumentModalTarget | null>(null);
  const [submitTarget, setSubmitTarget] = useState<RevisionRow | null>(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [assignmentsOpen, setAssignmentsOpen] = useState(false);
  const [ackOpen, setAckOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [submitForm] = Form.useForm<{ changeSummary: string }>();
  const [reviewForm] = Form.useForm<{ reviewedOn: Dayjs; remarks?: string }>();
  const [ackForm] = Form.useForm<{ acknowledgedOn: Dayjs }>();

  const { data, loading } = useQuery(HR_KARKUN_DOCUMENT_BY_ID, { variables: { _id: documentId } });
  const { data: audienceData, loading: audienceLoading } = useQuery(
    HR_KARKUN_DOCUMENT_ACKNOWLEDGEMENT_STATUS,
    { variables: { documentId } }
  );
  const options = { refetchQueries: KARKUN_DOCUMENT_REFETCH_QUERIES };
  const [createRevision] = useMutation(
    CREATE_HR_KARKUN_DOCUMENT_REVISION,
    options
  );
  const [recordReview, { loading: reviewing }] = useMutation(RECORD_HR_KARKUN_DOCUMENT_REVIEW, options);
  const [markObsolete] = useMutation(MARK_HR_KARKUN_DOCUMENT_OBSOLETE, options);
  const [reactivate] = useMutation(REACTIVATE_HR_KARKUN_DOCUMENT, options);
  const [recordAcknowledgements, { loading: acknowledging }] = useMutation(
    RECORD_HR_KARKUN_DOCUMENT_ACKNOWLEDGEMENTS,
    options
  );
  const [submitRevision, { loading: submitting }] = useMutation(SUBMIT_HR_KARKUN_DOCUMENT_REVISION, options);
  const [withdrawRevision] = useMutation(WITHDRAW_HR_KARKUN_DOCUMENT_REVISION, options);
  const [removeAcknowledgement] = useMutation(REMOVE_HR_KARKUN_DOCUMENT_ACKNOWLEDGEMENT, options);

  const document = data?.hrKarkunDocumentById;
  useDynamicBreadcrumbs([
    'HR - Karkuns',
    'Quality',
    'Documents',
    document?.documentNo || 'Document',
  ]);
  usePageHelp(<KarkunDocumentViewHelp />);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!document?._id) {
    return <Empty description="Document not found" style={{ padding: '80px 0' }} />;
  }

  const status = document.status as KarkunDocumentStatusValue;
  const isActive = status === KarkunDocumentStatus.ACTIVE;
  const revisions = (document.revisions ?? []).filter(
    (revision): revision is RevisionRow => !!revision?._id
  );
  const openRevision = revisions.find(revision =>
    OPEN_KARKUN_DOCUMENT_REVISION_STATUSES.includes(revision.status as KarkunDocumentRevisionStatusValue)
  );
  const audience = (audienceData?.hrKarkunDocumentAcknowledgementStatus ?? []).filter(
    (row): row is AudienceRow => !!row?.personId
  );
  const pendingIds = new Set(
    audience.filter(row => !row.acknowledgement).map(row => row.personId)
  );
  const assignments = (document.assignments ?? []).filter(
    (assignment): assignment is AssignmentRow => !!assignment?.targetId
  );
  const assignedDuties = assignments.filter(
    assignment => assignment.targetType === KarkunDocumentTargetType.DUTY
  );
  const assignedTeams = assignments.filter(
    assignment => assignment.targetType === KarkunDocumentTargetType.TEAM
  );
  const assignedPeople = assignments.filter(
    assignment => assignment.targetType === KarkunDocumentTargetType.PERSON
  );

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

  const handleNewRevision = async () => {
    try {
      const result = await createRevision({
        variables: { documentId },
      });
      message.success('Revision started', 2);
      const createdId = result.data?.createHrKarkunDocumentRevision?._id;
      if (createdId) history.push(paths.documentRevisionPath(documentId, createdId));
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  const handleSubmitRevision = async () => {
    if (!submitTarget) return;
    let values: { changeSummary: string };
    try {
      values = await submitForm.validateFields();
    } catch {
      return;
    }
    if (
      await run(
        submitRevision({ variables: { _id: submitTarget._id, changeSummary: values.changeSummary } }),
        'Revision submitted'
      )
    ) {
      setSubmitTarget(null);
    }
  };

  const handleReview = async () => {
    let values: { reviewedOn: Dayjs; remarks?: string };
    try {
      values = await reviewForm.validateFields();
    } catch {
      return;
    }
    if (
      await run(
        recordReview({
          variables: {
            _id: documentId,
            reviewedOn: toDateVariable(values.reviewedOn),
            remarks: values.remarks || null,
          },
        }),
        'Review recorded'
      )
    ) {
      setReviewOpen(false);
    }
  };

  const handleAcknowledge = async () => {
    let values: { acknowledgedOn: Dayjs };
    try {
      values = await ackForm.validateFields();
    } catch {
      return;
    }
    if (
      await run(
        recordAcknowledgements({
          variables: {
            documentId,
            personIds: selectedIds,
            acknowledgedOn: toDateVariable(values.acknowledgedOn),
          },
        }),
        'Acknowledgements recorded'
      )
    ) {
      setAckOpen(false);
      setSelectedIds([]);
    }
  };

  const revisionColumns = [
    {
      title: 'Revision',
      key: 'revisionNo',
      width: 100,
      render: (_t: unknown, revision: RevisionRow) => (
        <Button
          type="link"
          style={{ padding: 0, height: 'auto' }}
          onClick={() => history.push(paths.documentRevisionPath(documentId, revision._id))}
        >
          Rev {revision.revisionNo}
        </Button>
      ),
    },
    {
      title: 'Changes',
      key: 'changeSummary',
      render: (_t: unknown, revision: RevisionRow) => revision.changeSummary || '-',
    },
    {
      title: 'Effective',
      key: 'effectiveDate',
      width: 120,
      render: (_t: unknown, revision: RevisionRow) => formatQmsDate(revision.effectiveDate) || '-',
    },
    {
      title: 'Status',
      key: 'status',
      width: 120,
      render: (_t: unknown, revision: RevisionRow) => {
        const value = revision.status as KarkunDocumentRevisionStatusValue;
        return (
          <Space size={4}>
            <Tag color={KarkunDocumentRevisionStatusColors[value]}>
              {KarkunDocumentRevisionStatusNames[value] ?? revision.status}
            </Tag>
            {revision._id === document.currentRevisionId ? <Tag color="green">Current</Tag> : null}
          </Space>
        );
      },
    },
    ...(canManageDocuments
      ? [
          {
            key: 'action',
            width: 80,
            render: (_t: unknown, revision: RevisionRow) => {
              const value = revision.status as KarkunDocumentRevisionStatusValue;
              const isDraft = value === KarkunDocumentRevisionStatus.DRAFT;
              const isOpen = isDraft || value === KarkunDocumentRevisionStatus.SUBMITTED;
              if (!isOpen) return null;
              const variables = { _id: revision._id };
              return (
                <div className="list-actions-column">
                  {isDraft && isActive ? (
                    <Tooltip title="Submit for Approval">
                      <SendOutlined
                        className="list-actions-icon"
                        onClick={() => {
                          submitForm.setFieldsValue({ changeSummary: revision.changeSummary ?? '' });
                          setSubmitTarget(revision);
                        }}
                      />
                    </Tooltip>
                  ) : null}
                  <Popconfirm
                    title="Withdraw this revision?"
                    okText="Withdraw"
                    cancelText="No"
                    onConfirm={() => run(withdrawRevision({ variables }), 'Revision withdrawn')}
                  >
                    <Tooltip title="Withdraw">
                      <StopOutlined className="list-actions-icon" />
                    </Tooltip>
                  </Popconfirm>
                </div>
              );
            },
          },
        ]
      : []),
  ];

  const audienceColumns = [
    {
      title: 'Karkun',
      key: 'person',
      render: (_t: unknown, row: AudienceRow) =>
        row.person?._id ? (
          <PersonName
            person={{
              _id: row.person._id,
              name: row.person.sharedData?.name ?? '',
              imageUrl: row.person.sharedData?.imageUrl ?? undefined,
              imageThumbnailUrl: row.person.sharedData?.imageThumbnailUrl ?? undefined,
            }}
            onPersonNameClicked={() =>
              history.push(`${paths.karkunsEditFormPath(row.personId)}?default-active-tab=quality`)
            }
          />
        ) : null,
    },
    {
      title: 'Duties',
      key: 'duties',
      width: 180,
      render: (_t: unknown, row: AudienceRow) => karkunDutyNames(row.person?.karkunData?.teams),
    },
    {
      title: 'Acknowledged',
      key: 'acknowledgedAt',
      width: 160,
      render: (_t: unknown, row: AudienceRow) =>
        row.acknowledgement ? (
          formatQmsDate(row.acknowledgement.acknowledgedAt)
        ) : (
          <Tag color="orange">Pending</Tag>
        ),
    },
    ...(canManageDocuments
      ? [
          {
            key: 'action',
            width: 60,
            render: (_t: unknown, row: AudienceRow) =>
              row.acknowledgement?._id ? (
                <div className="list-actions-column">
                  <Popconfirm
                    title="Remove this acknowledgement?"
                    okText="Yes"
                    cancelText="No"
                    onConfirm={() =>
                      run(
                        removeAcknowledgement({
                          variables: { _id: row.acknowledgement?._id as string },
                        }),
                        'Acknowledgement removed'
                      )
                    }
                  >
                    <Tooltip title="Remove">
                      <DeleteOutlined className="list-actions-icon" />
                    </Tooltip>
                  </Popconfirm>
                </div>
              ) : null,
          },
        ]
      : []),
  ];

  const sections: CollapseProps['items'] = [
    {
      key: 'document',
      label: 'Document',
      children: (
        <Descriptions
          column={1}
          size="small"
          labelStyle={{ width: 180 }}
          items={[
            { key: 'no', label: 'Document No.', children: document.documentNo },
            { key: 'title', label: 'Title', children: document.title },
            {
              key: 'category',
              label: 'Category',
              children:
                KarkunDocumentCategoryNames[document.category as KarkunDocumentCategoryValue] ??
                document.category,
            },
            { key: 'owner', label: 'Owner', children: document.owner?.sharedData?.name || '-' },
            {
              key: 'current',
              label: 'Current Revision',
              children: document.currentRevision?.revisionNo ? (
                <Space size={8}>
                  {`Rev ${document.currentRevision.revisionNo}, effective ${formatQmsDate(document.effectiveDate)}`}
                  {document.currentRevision.hasContent ? (
                    <Button
                      type="link"
                      style={{ padding: 0, height: 'auto' }}
                      onClick={() =>
                        history.push(
                          paths.documentRevisionPath(documentId, document.currentRevision?._id as string)
                        )
                      }
                    >
                      Read
                    </Button>
                  ) : null}
                </Space>
              ) : (
                'None approved yet'
              ),
            },
            { key: 'interval', label: 'Review', children: describeInterval(document.reviewIntervalMonths) },
            {
              key: 'reviewDue',
              label: 'Next Review',
              children: document.reviewDueDate ? (
                <Space size={4}>
                  {formatQmsDate(document.reviewDueDate)}
                  {document.isReviewDue ? (
                    <Tag icon={<WarningOutlined />} color="orange">
                      Due
                    </Tag>
                  ) : null}
                </Space>
              ) : (
                '-'
              ),
            },
            ...(document.lastReviewedAt
              ? [{ key: 'lastReview', label: 'Last Reviewed', children: formatQmsDate(document.lastReviewedAt) }]
              : []),
            { key: 'description', label: 'Description', children: document.description || '-' },
            {
              key: 'status',
              label: 'Status',
              children: (
                <Tag color={KarkunDocumentStatusColors[status]}>
                  {KarkunDocumentStatusNames[status] ?? document.status}
                </Tag>
              ),
            },
          ]}
        />
      ),
    },
    {
      key: 'assignments',
      label: 'Applies To',
      children: (
        <>
          <Descriptions
            column={1}
            size="small"
            labelStyle={{ width: 180 }}
            items={[
              {
                key: 'duties',
                label: 'Duties',
                children: renderTargets(assignedDuties),
              },
              {
                key: 'teams',
                label: 'Teams',
                children: renderTargets(assignedTeams),
              },
              {
                key: 'people',
                label: 'Karkuns',
                children: renderTargets(assignedPeople),
              },
            ]}
          />
          {canManageDocuments && isActive ? (
            <Button style={{ marginTop: 12 }} onClick={() => setAssignmentsOpen(true)}>
              Change
            </Button>
          ) : null}
        </>
      ),
    },
  ];

  const tabs: TabsProps['items'] = [
    {
      key: TAB_DOCUMENT,
      label: 'Document',
      children: (
        <Collapse
          className="visitor-form-sections"
          defaultActiveKey={['document', 'assignments']}
          items={sections}
        />
      ),
    },
    {
      key: TAB_REVISIONS,
      label: 'Revisions',
      children: (
        <>
          <Table
            rowKey="_id"
            size="small"
            bordered
            pagination={false}
            dataSource={revisions}
            columns={revisionColumns}
            locale={{ emptyText: 'No revisions yet' }}
          />
          {canManageDocuments && isActive && !openRevision ? (
            <Popconfirm
              title="Start a new revision? It starts with the current revision's text."
              okText="Start"
              cancelText="No"
              onConfirm={handleNewRevision}
            >
              <Button style={{ marginTop: 12 }} icon={<PlusOutlined />}>
                New Revision
              </Button>
            </Popconfirm>
          ) : null}
        </>
      ),
    },
    {
      key: TAB_ACKNOWLEDGEMENTS,
      label: `Acknowledgements (${formatAcknowledged(document)})`,
      children: (
        <>
          {!document.currentRevisionId ? (
            <Alert
              type="info"
              showIcon
              style={{ marginBottom: 12 }}
              message="Acknowledgements can be recorded once a revision is approved."
            />
          ) : null}
          <Table
            rowKey="personId"
            size="small"
            bordered
            loading={audienceLoading && !audienceData}
            pagination={false}
            dataSource={audience}
            columns={audienceColumns}
            scroll={{ y: 420 }}
            rowSelection={
              canManageDocuments && isActive && document.currentRevisionId
                ? {
                    selectedRowKeys: selectedIds,
                    onChange: keys => setSelectedIds(keys as string[]),
                    getCheckboxProps: (row: AudienceRow) => ({ disabled: !pendingIds.has(row.personId) }),
                  }
                : undefined
            }
            locale={{ emptyText: 'The document does not apply to any karkun yet.' }}
          />
          {canManageDocuments && isActive && document.currentRevisionId ? (
            <Button
              style={{ marginTop: 12 }}
              type="primary"
              disabled={selectedIds.length === 0}
              onClick={() => {
                ackForm.setFieldsValue({ acknowledgedOn: dayjs().startOf('day') });
                setAckOpen(true);
              }}
            >
              Record Acknowledgement{selectedIds.length ? ` (${selectedIds.length})` : ''}
            </Button>
          ) : null}
        </>
      ),
    },
  ];

  return (
    <div className={`visitor-form${activeTab === TAB_DOCUMENT ? '' : ' karkun-document-view-wide'}`}>
      <Tabs
        activeKey={activeTab}
        onChange={key => setPageParams({ 'default-active-tab': key })}
        items={tabs}
      />
      <Space style={{ marginTop: 16, width: '100%', justifyContent: 'flex-end' }}>
        <Button onClick={() => history.push(paths.documentsPath)}>Back</Button>
        {document.currentRevisionId ? (
          <Button onClick={() => history.push(`${paths.sopRulesPath}?documentId=${documentId}`)}>
            Compliance Rules
          </Button>
        ) : null}
        {canManageDocuments && !isActive ? (
          <Popconfirm
            title="Bring this document back into use?"
            okText="Yes"
            cancelText="No"
            onConfirm={() => run(reactivate({ variables: { _id: documentId } }), 'Document reactivated')}
          >
            <Button>Reactivate</Button>
          </Popconfirm>
        ) : null}
        {canManageDocuments && isActive ? (
          <Popconfirm
            title="Mark this document obsolete?"
            okText="Yes"
            cancelText="No"
            onConfirm={() => run(markObsolete({ variables: { _id: documentId } }), 'Document marked obsolete')}
          >
            <Button>Mark Obsolete</Button>
          </Popconfirm>
        ) : null}
        {(canManageDocuments || canApproveDocuments) && isActive && document.currentRevisionId ? (
          <Button
            onClick={() => {
              reviewForm.setFieldsValue({ reviewedOn: dayjs().startOf('day'), remarks: undefined });
              setReviewOpen(true);
            }}
          >
            Record Review
          </Button>
        ) : null}
        {canManageDocuments ? (
          <Button
            type="primary"
            onClick={() =>
              setDocumentTarget({
                _id: document._id,
                version: document.version,
                documentNo: document.documentNo,
                title: document.title,
                category: document.category,
                description: document.description,
                ownerPersonId: document.ownerPersonId,
                ownerName: document.owner?.sharedData?.name,
                reviewIntervalMonths: document.reviewIntervalMonths,
              })
            }
          >
            Edit
          </Button>
        ) : null}
      </Space>
      <AuditInfo record={document} />

      <KarkunDocumentModal target={documentTarget} onClose={() => setDocumentTarget(null)} />
      <KarkunAssignmentsModal
        open={assignmentsOpen}
        documentId={documentId}
        dutyIds={assignedDuties.map(assignment => assignment.targetId)}
        teamIds={assignedTeams.map(assignment => assignment.targetId)}
        people={assignedPeople.map(assignment => ({
          _id: assignment.targetId,
          name: assignment.targetName ?? '',
        }))}
        onClose={() => setAssignmentsOpen(false)}
      />

      <Modal
        title={`Submit Rev ${submitTarget?.revisionNo ?? ''} for Approval`}
        open={!!submitTarget}
        okText="Submit"
        confirmLoading={submitting}
        onOk={handleSubmitRevision}
        onCancel={() => setSubmitTarget(null)}
        forceRender
      >
        <Form form={submitForm} layout="vertical" style={{ width: '100%' }}>
          <Form.Item
            name="changeSummary"
            label="Changes"
            extra="What changed in this revision. Its text can't change after it is submitted."
            rules={[{ required: true, whitespace: true, message: 'Please describe what changed.' }]}
          >
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Record Review"
        open={reviewOpen}
        okText="Save"
        confirmLoading={reviewing}
        onOk={handleReview}
        onCancel={() => setReviewOpen(false)}
        forceRender
      >
        <Form form={reviewForm} layout="vertical" style={{ width: '100%' }}>
          <Form.Item
            name="reviewedOn"
            label="Reviewed On"
            extra="The current revision was reviewed and is still right. The next review is due one interval later."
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
        title={`Record Acknowledgement (${selectedIds.length})`}
        open={ackOpen}
        okText="Save"
        confirmLoading={acknowledging}
        onOk={handleAcknowledge}
        onCancel={() => setAckOpen(false)}
        forceRender
      >
        <Form form={ackForm} layout="vertical" style={{ width: '100%' }}>
          <Form.Item
            name="acknowledgedOn"
            label={`Acknowledged Rev ${document.currentRevision?.revisionNo ?? ''} On`}
            rules={[{ required: true, message: 'Please enter the date.' }]}
          >
            <DatePicker format="DD MMM YYYY" style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default KarkunDocumentView;
