import React, { useEffect, useState } from 'react';
import { Prompt, type RouteComponentProps } from 'react-router';
import { useApolloClient, useMutation, useQuery } from '@apollo/client/react';
import { DownOutlined, FileTextOutlined, RobotOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Checkbox,
  Collapse,
  Descriptions,
  Drawer,
  Dropdown,
  Empty,
  Form,
  Input,
  Modal,
  Segmented,
  Space,
  Spin,
  Tag,
  type CollapseProps,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import {
  HrDocumentRevisionStatus,
  HrDocumentRevisionStatusColors,
  HrDocumentRevisionStatusNames,
  HrDocumentStatus,
  HrFileOwnerType,
  type HrDocumentRevisionStatusValue,
} from 'meteor/idreesia-common/constants/hr/qms';
import { HrEmployeesSubModulePaths as paths } from '/imports/ui/modules/hr-employees';
import AuditInfo from '/imports/ui/modules/common/audit-info/audit-info';

import { useAiDrafting } from '../common/ai/use-ai-drafting';
import MarkdownText from '../common/markdown/markdown-text';
import { HR_FILES } from '../common/qms/gql';
import { formatQmsDate, useQmsAccess } from '../common/qms/qms-display';
import {
  DOCUMENT_REFETCH_QUERIES,
  DRAFT_HR_DOCUMENT_CONTENT,
  HR_DOCUMENT_FILE_MARKDOWN,
  HR_DOCUMENT_REVISION_CONTENT,
  REVIEW_HR_DOCUMENT_CONTENT,
  SAVE_HR_DOCUMENT_REVISION_CONTENT,
  UPDATE_HR_DOCUMENT_REVISION,
} from './gql';

type Props = RouteComponentProps<{ documentId: string; revisionId: string }>;

// Word and PDF files can be converted to Markdown.
const CONVERTIBLE_TYPES = [
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/pdf',
];

const UNSAVED_MESSAGE = 'The text has unsaved changes. Leave without saving?';

interface DraftValues {
  notes?: string;
  revise?: boolean;
}

/**
 * One revision's text, in Markdown. A draft is written here (by hand, from
 * its Word or PDF file, or with AI); other revisions are shown read-only.
 */
const RevisionContentPage = ({ match, history }: Props) => {
  const { documentId, revisionId } = match.params;
  const client = useApolloClient();
  const { canManageDocuments, canApproveDocuments } = useQmsAccess();
  const { aiDrafting } = useAiDrafting(canManageDocuments || canApproveDocuments);
  const [text, setText] = useState('');
  const [savedText, setSavedText] = useState('');
  const [mode, setMode] = useState<'write' | 'preview'>('write');
  // The text before an AI draft or a conversion replaced it.
  const [undoText, setUndoText] = useState<string | null>(null);
  const [suggestedSummary, setSuggestedSummary] = useState<string | null>(null);
  const [review, setReview] = useState<string | null>(null);
  const [draftOpen, setDraftOpen] = useState(false);
  const [converting, setConverting] = useState(false);
  const [draftForm] = Form.useForm<DraftValues>();

  const { data, loading } = useQuery(HR_DOCUMENT_REVISION_CONTENT, {
    variables: { _id: revisionId },
    fetchPolicy: 'cache-and-network',
  });
  const revision = data?.hrDocumentRevisionById;
  const document = revision?.document;
  const options = { refetchQueries: DOCUMENT_REFETCH_QUERIES };
  const [saveContent, { loading: saving }] = useMutation(SAVE_HR_DOCUMENT_REVISION_CONTENT, options);
  const [updateRevision] = useMutation(UPDATE_HR_DOCUMENT_REVISION, options);
  const [draftContent, { loading: drafting }] = useMutation(DRAFT_HR_DOCUMENT_CONTENT);
  const [reviewContent, { loading: reviewing }] = useMutation(REVIEW_HR_DOCUMENT_CONTENT);

  const isDraft = revision?.status === HrDocumentRevisionStatus.DRAFT;
  const editable = !!revision && isDraft && canManageDocuments && document?.status === HrDocumentStatus.ACTIVE;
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

  /** Puts new text in the editor, keeping the old for Undo. */
  const replaceText = (next: string) => {
    setUndoText(text);
    setText(next);
    setMode('preview');
  };

  const handleSave = async () => {
    try {
      await saveContent({
        variables: { _id: revisionId, version: revision.version as number, content: text || null },
      });
      setUndoText(null);
      message.success('Saved', 2);
    } catch (error) {
      message.error((error as Error).message, 5);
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

  const handleDraft = async () => {
    const values = draftForm.getFieldsValue();
    const revise = !!text.trim() && values.revise !== false;
    if (!values.notes?.trim() && !revise) {
      message.error('Say what the document should cover.', 4);
      return;
    }
    try {
      const result = await draftContent({
        variables: {
          documentId,
          notes: values.notes || null,
          baseContent: revise ? text : null,
        },
      });
      const draft = result.data?.draftHrDocumentContent;
      if (!draft?.content) return;
      setDraftOpen(false);
      replaceText(draft.content);
      setSuggestedSummary(draft.changeSummary && !revision.changeSummary ? draft.changeSummary : null);
      if (draft.warning) message.warning(draft.warning, 6);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  const handleReview = async () => {
    try {
      const result = await reviewContent({ variables: { documentId, content: text } });
      const reply = result.data?.reviewHrDocumentContent;
      if (!reply?.review) return;
      setReview(reply.review);
      if (reply.warning) message.warning(reply.warning, 6);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  const handleUseSummary = async () => {
    try {
      await updateRevision({ variables: { _id: revisionId, changeSummary: suggestedSummary } });
      setSuggestedSummary(null);
      message.success('Summary of changes saved', 2);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  const showEditor = editable && mode === 'write';

  const sections: CollapseProps['items'] = [
    {
      key: 'revision',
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
            ...(revision.effectiveDate
              ? [{ key: 'effective', label: 'Effective From', children: formatQmsDate(revision.effectiveDate) }]
              : []),
            { key: 'changes', label: 'Changes', children: revision.changeSummary || '-' },
            { key: 'files', label: 'Files', children: revision.fileCount ?? 0 },
          ]}
        />
      ),
    },
    {
      key: 'content',
      label: 'Content',
      children: (
        <>
          <div className="revision-content-toolbar">
            {editable ? (
              <Segmented
                value={mode}
                onChange={value => setMode(value as 'write' | 'preview')}
                options={[
                  { value: 'write', label: 'Write' },
                  { value: 'preview', label: 'Preview' },
                ]}
              />
            ) : (
              <span />
            )}
            <Space wrap>
              {editable && convertibleFiles.length ? (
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
              ) : null}
              {editable && aiDrafting ? (
                <Button
                  icon={<RobotOutlined />}
                  loading={drafting}
                  onClick={() => {
                    draftForm.setFieldsValue({ notes: '', revise: true });
                    setDraftOpen(true);
                  }}
                >
                  Draft with AI
                </Button>
              ) : null}
              {aiDrafting && text.trim() ? (
                <Button icon={<RobotOutlined />} loading={reviewing} onClick={handleReview}>
                  Review with AI
                </Button>
              ) : null}
            </Space>
          </div>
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
          {showEditor ? (
            <>
              <Input.TextArea
                className="revision-content-editor"
                value={text}
                autoSize={{ minRows: 20, maxRows: 40 }}
                placeholder="Write the document here, in Markdown, or convert its file or draft it with AI."
                onChange={event => setText(event.target.value)}
              />
              <div className="revision-content-hint">
                Markdown: ## Section, ### Subsection, - bullet, 1. numbered step, **bold**, | table | rows |.
              </div>
            </>
          ) : null}
          {!showEditor && text.trim() ? (
            <div className="revision-content-preview">
              <MarkdownText text={text} document />
            </div>
          ) : null}
          {!showEditor && !text.trim() ? (
            <Empty
              className="revision-content-empty"
              description={
                revision.fileCount ? 'This revision has no text: its content is in its files.' : 'No text yet.'
              }
            />
          ) : null}
        </>
      ),
    },
  ];

  return (
    <div className="visitor-form revision-content-page">
      <Prompt when={dirty} message={UNSAVED_MESSAGE} />
      {isDraft && revision.returnReason ? (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          message={`Returned on ${formatQmsDate(revision.returnedAt)}: ${revision.returnReason}`}
        />
      ) : null}
      <Collapse
        className="visitor-form-sections"
        defaultActiveKey={['revision', 'content']}
        items={sections}
      />
      <Space style={{ marginTop: 16, width: '100%', justifyContent: 'flex-end' }}>
        <Button onClick={() => history.push(paths.hrDocumentPath(documentId))}>Back</Button>
        {editable ? (
          <Button type="primary" loading={saving} disabled={!dirty} onClick={handleSave}>
            Save
          </Button>
        ) : null}
      </Space>
      <AuditInfo record={revision} />

      <Modal
        title="Draft with AI"
        open={draftOpen}
        okText="Draft"
        confirmLoading={drafting}
        onOk={handleDraft}
        onCancel={() => setDraftOpen(false)}
        forceRender
      >
        <Form form={draftForm} layout="vertical" style={{ width: '100%' }}>
          <Form.Item
            name="notes"
            label={text.trim() ? 'What to change' : 'What the document should cover'}
            extra="The AI writes a draft into the editor. Nothing is saved until you check it and click Save."
          >
            <Input.TextArea
              rows={5}
              maxLength={4000}
              placeholder={
                text.trim()
                  ? 'e.g. Add a step for checking the fridge temperature twice a day.'
                  : 'e.g. How kitchen staff clean the kitchen each day, who checks it, and what is recorded.'
              }
            />
          </Form.Item>
          {text.trim() ? (
            <Form.Item name="revise" valuePropName="checked" style={{ marginBottom: 0 }}>
              <Checkbox>Revise the current text (otherwise write from scratch)</Checkbox>
            </Form.Item>
          ) : null}
        </Form>
      </Modal>

      <Drawer title="AI Review" open={review !== null} width={520} onClose={() => setReview(null)}>
        <MarkdownText text={review ?? ''} />
        <div className="revision-content-hint" style={{ marginTop: 16 }}>
          Suggestions only. Nothing has been changed.
        </div>
      </Drawer>
    </div>
  );
};

export default RevisionContentPage;
