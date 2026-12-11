import React, { useEffect, useState } from 'react';
import { Prompt, type RouteComponentProps } from 'react-router';
import dayjs, { type Dayjs } from 'dayjs';
import { useApolloClient, useMutation, useQuery } from '@apollo/client/react';
import { DownOutlined, FileTextOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  DatePicker,
  Descriptions,
  Dropdown,
  Empty,
  Form,
  Input,
  Modal,
  Popconfirm,
  Space,
  Spin,
  Tabs,
  Tag,
  type TabsProps,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useDynamicBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import {
  HrDocumentRevisionStatus,
  HrDocumentRevisionStatusColors,
  HrDocumentRevisionStatusNames,
  HrDocumentStatus,
  HrFileOwnerType,
  type HrDocumentRevisionStatusValue,
} from 'meteor/idreesia-common/constants/hr/qms';
import { MarkdownEditor } from '/imports/ui/modules/helpers/controls';
import { HrEmployeesSubModulePaths as paths } from '/imports/ui/modules/hr-employees';
import AuditInfo from '/imports/ui/modules/common/audit-info/audit-info';

import { useAiDrafting } from '../common/ai/use-ai-drafting';
import MarkdownText from '../common/markdown/markdown-text';
import HrFilesPanel from '../common/qms/files-panel';
import { HR_FILES } from '../common/qms/gql';
import { formatQmsDate, toDateVariable, useQmsAccess } from '../common/qms/qms-display';
import {
  APPROVE_HR_DOCUMENT_REVISION,
  DOCUMENT_REFETCH_QUERIES,
  HR_DOCUMENT_FILE_MARKDOWN,
  HR_DOCUMENT_REVISION_CONTENT,
  RETURN_HR_DOCUMENT_REVISION,
  SAVE_HR_DOCUMENT_REVISION_CONTENT,
  SUBMIT_HR_DOCUMENT_REVISION,
  UPDATE_HR_DOCUMENT_REVISION,
  WITHDRAW_HR_DOCUMENT_REVISION,
} from './gql';
import DocumentAiPanel from './document-ai-panel';

type Props = RouteComponentProps<{ documentId: string; revisionId: string }>;

// Word and PDF files can be converted to Markdown.
const CONVERTIBLE_TYPES = [
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/pdf',
];

const UNSAVED_MESSAGE = 'The text has unsaved changes. Leave without saving?';

const TAB_REVISION = 'revision';
const TAB_CONTENT = 'content';
const TAB_FILES = 'files';
const TAB_KEYS = [TAB_REVISION, TAB_CONTENT, TAB_FILES];

/**
 * One revision of a document: its text (in Markdown), summary of changes,
 * files, and the steps its status allows. A draft's text is written here (by
 * hand, from its Word or PDF file, or with AI); other revisions are read-only.
 */
const RevisionContentPage = ({ match, history, location }: Props) => {
  const { documentId, revisionId } = match.params;
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: ['default-active-tab'],
    paramDefaultValues: { 'default-active-tab': TAB_CONTENT },
  });
  const requestedTab = String(queryParams['default-active-tab'] || TAB_CONTENT);
  const activeTab = TAB_KEYS.includes(requestedTab) ? requestedTab : TAB_CONTENT;
  const client = useApolloClient();
  const { canManageDocuments, canApproveDocuments } = useQmsAccess();
  const { aiDrafting } = useAiDrafting(canManageDocuments || canApproveDocuments);
  const [text, setText] = useState('');
  const [savedText, setSavedText] = useState('');
  const [summary, setSummary] = useState('');
  // The text before an AI draft or a conversion replaced it.
  const [undoText, setUndoText] = useState<string | null>(null);
  const [suggestedSummary, setSuggestedSummary] = useState<string | null>(null);
  // Draft with AI, beside the editor. The editor is read-only while the AI replies.
  const [aiBusy, setAiBusy] = useState(false);
  const [returnOpen, setReturnOpen] = useState(false);
  const [approveOpen, setApproveOpen] = useState(false);
  const [converting, setConverting] = useState(false);
  const [returnForm] = Form.useForm<{ returnReason: string }>();
  const [approveForm] = Form.useForm<{ effectiveDate: Dayjs }>();

  const { data, loading } = useQuery(HR_DOCUMENT_REVISION_CONTENT, {
    variables: { _id: revisionId },
    fetchPolicy: 'cache-and-network',
  });
  const revision = data?.hrDocumentRevisionById;
  const document = revision?.document;
  const options = { refetchQueries: DOCUMENT_REFETCH_QUERIES };
  const [saveContent, { loading: saving }] = useMutation(SAVE_HR_DOCUMENT_REVISION_CONTENT, options);
  const [updateRevision, { loading: savingSummary }] = useMutation(UPDATE_HR_DOCUMENT_REVISION, options);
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

  const isDraft = revision?.status === HrDocumentRevisionStatus.DRAFT;
  const isSubmitted = revision?.status === HrDocumentRevisionStatus.SUBMITTED;
  const isDocumentActive = document?.status === HrDocumentStatus.ACTIVE;
  const editable = !!revision && isDraft && canManageDocuments && isDocumentActive;
  // Files to convert: this revision's, and the current revision's.
  const currentRevisionId =
    document?.currentRevisionId && document.currentRevisionId !== revisionId
      ? document.currentRevisionId
      : null;
  const { data: ownFiles } = useQuery(HR_FILES, {
    variables: { ownerType: HrFileOwnerType.DOCUMENT_REVISION, ownerId: revisionId },
    skip: !editable,
  });
  const { data: currentFiles } = useQuery(HR_FILES, {
    variables: { ownerType: HrFileOwnerType.DOCUMENT_REVISION, ownerId: currentRevisionId ?? '' },
    skip: !editable || !currentRevisionId,
  });
  const convertibleFiles = [
    ...(ownFiles?.hrFiles ?? []).map(file => ({ file, label: file?.name })),
    ...(currentFiles?.hrFiles ?? []).map(file => ({ file, label: `${file?.name} (current revision)` })),
  ].filter(({ file }) => file?._id && CONVERTIBLE_TYPES.includes(file.mimeType ?? ''));

  useDynamicBreadcrumbs([
    'HR - Employees',
    'Quality',
    'Documents',
    document?.documentNo || 'Document',
    revision?.revisionNo ? `Rev ${revision.revisionNo}` : 'Revision',
  ]);

  // Load the saved text, and again after each save.
  useEffect(() => {
    if (!revision?._id) return;
    setText(revision.content ?? '');
    setSavedText(revision.content ?? '');
  }, [revision?._id, revision?.version, revision?.content]);

  useEffect(() => {
    setSummary(revision?.changeSummary ?? '');
  }, [revision?._id, revision?.changeSummary]);

  const dirty = editable && text !== savedText;

  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  if (loading && !revision) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!revision?._id || revision.documentId !== documentId) {
    return <Empty description="Revision not found" style={{ padding: '80px 0' }} />;
  }

  const status = revision.status as HrDocumentRevisionStatusValue;
  const variables = { _id: revisionId };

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

  /** Puts new text in the editor, keeping the old for Undo. */
  const replaceText = (next: string) => {
    setUndoText(text);
    setText(next);
  };

  const saveText = async () => {
    await saveContent({
      variables: { _id: revisionId, version: revision.version as number, content: text || null },
    });
    setUndoText(null);
  };

  const handleSave = () => run(saveText(), 'Saved');

  // Unsaved text is saved first, so what is submitted is what is on screen.
  const handleSubmit = () =>
    run(
      (async () => {
        if (dirty) await saveText();
        await submitRevision({ variables });
      })(),
      'Revision submitted'
    );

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
        'Revision approved'
      )
    ) {
      setApproveOpen(false);
    }
  };

  const handleConvert = (fileId: string) => {
    const convert = async () => {
      setConverting(true);
      try {
        const result = await client.query({
          query: HR_DOCUMENT_FILE_MARKDOWN,
          variables: { fileId },
          fetchPolicy: 'network-only',
        });
        const converted = result.data?.hrDocumentFileMarkdown;
        if (!converted?.content) return;
        replaceText(converted.content);
        if (converted.truncated) {
          message.warning('The file was longer than a revision can hold, so the end was cut.', 6);
        } else {
          message.success('Converted. Check the text and fix any formatting before saving.', 4);
        }
      } catch (error) {
        message.error((error as Error).message, 5);
      } finally {
        setConverting(false);
      }
    };
    if (text.trim()) {
      Modal.confirm({
        title: 'Replace the text?',
        content: 'The text from the file replaces what is in the editor. You can undo it until you save.',
        okText: 'Replace',
        onOk: () => {
          convert();
        },
      });
    } else {
      convert();
    }
  };

  /** A reply from Draft with AI that changed the text. */
  const handleAiText = (next: string, changeSummary: string | null) => {
    replaceText(next);
    if (changeSummary && !revision.changeSummary) setSuggestedSummary(changeSummary);
  };

  const handleUseSummary = async () => {
    if (
      await run(
        updateRevision({ variables: { ...variables, changeSummary: suggestedSummary } }),
        'Summary of changes saved'
      )
    ) {
      setSuggestedSummary(null);
    }
  };

  const dateItems = [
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
  ].filter(Boolean) as Array<{ key: string; label: string; children: React.ReactNode }>;

  const summaryEditor = (
    <div style={{ width: '100%' }}>
      <Input.TextArea
        rows={2}
        value={summary}
        placeholder="What changed in this revision"
        onChange={event => setSummary(event.target.value)}
      />
      <Button
        size="small"
        style={{ marginTop: 8 }}
        loading={savingSummary}
        disabled={summary === (revision.changeSummary ?? '')}
        onClick={() =>
          run(updateRevision({ variables: { ...variables, changeSummary: summary || null } }), 'Saved')
        }
      >
        Save
      </Button>
    </div>
  );

  // The AI sidebar: Draft with AI on a draft the user can edit, and Review with AI on any text.
  const showAiPanel = aiDrafting && (editable || !!text.trim());

  const tabs: TabsProps['items'] = [
    {
      key: TAB_REVISION,
      label: 'Revision',
      children: (
        <Descriptions
          column={1}
          size="small"
          labelStyle={{ width: 180 }}
          items={[
            {
              key: 'document',
              label: 'Document',
              children: `${document?.documentNo ?? ''} · ${document?.title ?? ''}`,
            },
            { key: 'revision', label: 'Revision', children: `Rev ${revision.revisionNo}` },
            {
              key: 'status',
              label: 'Status',
              children: (
                <Space size={4}>
                  <Tag color={HrDocumentRevisionStatusColors[status]}>
                    {HrDocumentRevisionStatusNames[status] ?? revision.status}
                  </Tag>
                  {revision._id === document?.currentRevisionId ? <Tag color="green">Current</Tag> : null}
                </Space>
              ),
            },
            ...dateItems,
            {
              key: 'changes',
              label: 'Changes',
              children: editable ? summaryEditor : revision.changeSummary || '-',
            },
          ]}
        />
      ),
    },
    {
      key: TAB_CONTENT,
      label: 'Content',
      children: (
        <div className="revision-content-split">
          <div className="revision-content-main">
          {editable && convertibleFiles.length ? (
            <div className="revision-content-toolbar">
              <Dropdown
                trigger={['click']}
                menu={{
                  items: convertibleFiles.map(({ file, label }) => ({ key: file?._id as string, label })),
                  onClick: ({ key }) => handleConvert(key),
                }}
              >
                <Button icon={<FileTextOutlined />} loading={converting}>
                  Convert from File <DownOutlined />
                </Button>
              </Dropdown>
            </div>
          ) : null}
          {undoText !== null ? (
            <Alert
              type="info"
              showIcon
              style={{ marginBottom: 12 }}
              message="The text was replaced. Check it before saving."
              action={
                <Button
                  size="small"
                  onClick={() => {
                    setText(undoText);
                    setUndoText(null);
                  }}
                >
                  Undo
                </Button>
              }
            />
          ) : null}
          {suggestedSummary ? (
            <Alert
              type="info"
              showIcon
              closable
              style={{ marginBottom: 12 }}
              message={`Suggested summary of changes: ${suggestedSummary}`}
              onClose={() => setSuggestedSummary(null)}
              action={
                <Button size="small" onClick={handleUseSummary}>
                  Use It
                </Button>
              }
            />
          ) : null}
            {/* Takes the height left under the toolbar and notices; the text scrolls inside. */}
            <div className="revision-content-body">
              {editable ? (
                <MarkdownEditor
                  value={text}
                  onChange={setText}
                  readOnly={aiBusy}
                  fill
                  placeholder="Write the document here, or convert its file or draft it with AI."
                />
              ) : null}
              {!editable && text.trim() ? (
                <div className="revision-content-preview">
                  <MarkdownText text={text} document />
                </div>
              ) : null}
              {!editable && !text.trim() ? (
                <Empty
                  className="revision-content-empty"
                  description={
                    revision.fileCount ? 'This revision has no text: its content is in its files.' : 'No text yet.'
                  }
                />
              ) : null}
            </div>
          </div>
          {showAiPanel ? (
            <DocumentAiPanel
              documentId={documentId}
              content={text}
              canDraft={editable}
              onApply={handleAiText}
              onBusyChange={setAiBusy}
            />
          ) : null}
        </div>
      ),
    },
    {
      key: TAB_FILES,
      label: revision.fileCount ? `Files (${revision.fileCount})` : 'Files',
      children: (
        <HrFilesPanel
          ownerType={HrFileOwnerType.DOCUMENT_REVISION}
          ownerId={revisionId}
          canManage={editable}
          refetchQueries={['hrDocumentById', 'hrDocumentRevisionContent']}
        />
      ),
    },
  ];

  return (
    <div
      className={`visitor-form revision-content-page${
        showAiPanel && activeTab === TAB_CONTENT ? ' with-ai-chat' : ''
      }`}
    >
      <Prompt when={dirty} message={UNSAVED_MESSAGE} />
      {isDraft && revision.returnReason ? (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          message={`Returned on ${formatQmsDate(revision.returnedAt)}: ${revision.returnReason}`}
        />
      ) : null}
      <Tabs
        activeKey={activeTab}
        onChange={key => setPageParams({ 'default-active-tab': key })}
        items={tabs}
      />
      <Space style={{ marginTop: 16, width: '100%', justifyContent: 'flex-end' }}>
        <Button onClick={() => history.push(paths.hrDocumentPath(documentId))}>Back</Button>
        {(isDraft || isSubmitted) && canManageDocuments ? (
          <Popconfirm
            title="Withdraw this revision?"
            okText="Withdraw"
            cancelText="No"
            onConfirm={() => run(withdrawRevision({ variables }), 'Revision withdrawn')}
          >
            <Button loading={withdrawing}>Withdraw</Button>
          </Popconfirm>
        ) : null}
        {editable ? (
          <Button loading={saving} disabled={!dirty} onClick={handleSave}>
            Save
          </Button>
        ) : null}
        {editable ? (
          <Popconfirm
            title="Submit this revision for approval? Its text and files can't change after this."
            okText="Submit"
            cancelText="No"
            onConfirm={handleSubmit}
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
      <AuditInfo record={revision} />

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
    </div>
  );
};

export default RevisionContentPage;
