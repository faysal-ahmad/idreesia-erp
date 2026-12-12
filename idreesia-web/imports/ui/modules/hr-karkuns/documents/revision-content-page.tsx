import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Prompt, type RouteComponentProps } from 'react-router';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import { TranslationOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  DatePicker,
  Descriptions,
  Empty,
  Form,
  Input,
  Modal,
  Popconfirm,
  Segmented,
  Space,
  Spin,
  Tabs,
  Tag,
  type TabsProps,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useDynamicBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import { HrKarkunAiDocumentChatEvent } from 'meteor/idreesia-common/constants/hr/karkun-ai';
import {
  KarkunDocumentLanguage,
  KarkunDocumentLanguageNames,
  KarkunDocumentRevisionStatus,
  KarkunDocumentRevisionStatusColors,
  KarkunDocumentRevisionStatusNames,
  KarkunDocumentStatus,
  type KarkunDocumentLanguageValue,
  type KarkunDocumentRevisionStatusValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import { MarkdownEditor } from '/imports/ui/modules/helpers/controls';
import { HrKarkunsSubModulePaths as paths } from '/imports/ui/modules/hr-karkuns';
import AuditInfo from '/imports/ui/modules/common/audit-info/audit-info';

import { postEventStream } from '../common/ai/post-event-stream';
import { useAiDrafting } from '../common/ai/use-ai-drafting';
import MarkdownText from '../common/markdown/markdown-text';
import { formatQmsDate, toDateVariable, useKarkunQmsAccess } from '../common/qms/qms-display';
import {
  APPROVE_HR_KARKUN_DOCUMENT_REVISION,
  KARKUN_DOCUMENT_REFETCH_QUERIES,
  HR_KARKUN_DOCUMENT_REVISION_CONTENT,
  RETURN_HR_KARKUN_DOCUMENT_REVISION,
  SAVE_HR_KARKUN_DOCUMENT_REVISION_CONTENT,
  SUBMIT_HR_KARKUN_DOCUMENT_REVISION,
  UPDATE_HR_KARKUN_DOCUMENT_REVISION,
  WITHDRAW_HR_KARKUN_DOCUMENT_REVISION,
} from './gql';
import KarkunDocumentAiPanel from './document-ai-panel';
import useFillHeight from './use-fill-height';

type Props = RouteComponentProps<{ documentId: string; revisionId: string }>;

type ByLanguage<T> = Record<KarkunDocumentLanguageValue, T>;

const EN = KarkunDocumentLanguage.ENGLISH;
const UR = KarkunDocumentLanguage.URDU;
const LANGUAGES: KarkunDocumentLanguageValue[] = [EN, UR];
const otherLanguage = (language: KarkunDocumentLanguageValue) => (language === EN ? UR : EN);

const UNSAVED_MESSAGE = 'The text has unsaved changes. Leave without saving?';

const TAB_REVISION = 'revision';
const TAB_CONTENT = 'content';
const TAB_KEYS = [TAB_REVISION, TAB_CONTENT];

const PLACEHOLDERS: ByLanguage<string> = {
  en: 'Write the document here, or draft it with AI.',
  ur: 'Write the Urdu text here, update it from the English text, or draft it with AI.',
};

const timeOf = (value: string | null | undefined) => (value ? new Date(value).getTime() || 0 : 0);

/**
 * One revision of a document: its text in Markdown, in English (required) and
 * Urdu (optional), its summary of changes, and the steps its status allows. A
 * draft's text is written here, by hand or with AI, one language at a time;
 * once one language is right, the AI can bring the other in line with it.
 * Other revisions are read-only.
 */
const KarkunRevisionContentPage = ({ match, history, location }: Props) => {
  const { documentId, revisionId } = match.params;
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: ['default-active-tab'],
    paramDefaultValues: { 'default-active-tab': TAB_CONTENT },
  });
  const requestedTab = String(queryParams['default-active-tab'] || TAB_CONTENT);
  const activeTab = TAB_KEYS.includes(requestedTab) ? requestedTab : TAB_CONTENT;
  const { canManageDocuments, canApproveDocuments } = useKarkunQmsAccess();
  const { aiDrafting } = useAiDrafting(canManageDocuments || canApproveDocuments);
  const [language, setLanguage] = useState<KarkunDocumentLanguageValue>(EN);
  const [texts, setTexts] = useState<ByLanguage<string>>({ en: '', ur: '' });
  const [savedTexts, setSavedTexts] = useState<ByLanguage<string>>({ en: '', ur: '' });
  // The text before an AI change replaced it, per language.
  const [undoTexts, setUndoTexts] = useState<ByLanguage<string | null>>({ en: null, ur: null });
  // When each language's text last changed: saved times, then edits on this page.
  const [changedAt, setChangedAt] = useState<ByLanguage<number>>({ en: 0, ur: 0 });
  const [summary, setSummary] = useState('');
  const [suggestedSummary, setSuggestedSummary] = useState<string | null>(null);
  // Draft with AI, beside the editor, per language. The editor is read-only while the AI replies.
  const [aiBusyBy, setAiBusyBy] = useState<ByLanguage<boolean>>({ en: false, ur: false });
  // Updating the other language: characters written so far, or null when idle.
  const [updating, setUpdating] = useState<number | null>(null);
  const updateAborter = useRef<AbortController | null>(null);
  // The text and the AI sidebar take the height left in the window.
  const pageRef = useRef<HTMLDivElement>(null);
  const splitRef = useRef<HTMLDivElement>(null);
  const splitHeight = useFillHeight(pageRef, splitRef);
  const [returnOpen, setReturnOpen] = useState(false);
  const [approveOpen, setApproveOpen] = useState(false);
  const [returnForm] = Form.useForm<{ returnReason: string }>();
  const [approveForm] = Form.useForm<{ effectiveDate: Dayjs }>();

  const { data, loading } = useQuery(HR_KARKUN_DOCUMENT_REVISION_CONTENT, {
    variables: { _id: revisionId },
    fetchPolicy: 'cache-and-network',
  });
  const revision = data?.hrKarkunDocumentRevisionById;
  const document = revision?.document;
  const options = { refetchQueries: KARKUN_DOCUMENT_REFETCH_QUERIES };
  const [saveContent, { loading: saving }] = useMutation(SAVE_HR_KARKUN_DOCUMENT_REVISION_CONTENT, options);
  const [updateRevision, { loading: savingSummary }] = useMutation(UPDATE_HR_KARKUN_DOCUMENT_REVISION, options);
  const [submitRevision, { loading: submitting }] = useMutation(SUBMIT_HR_KARKUN_DOCUMENT_REVISION, options);
  const [withdrawRevision, { loading: withdrawing }] = useMutation(
    WITHDRAW_HR_KARKUN_DOCUMENT_REVISION,
    options
  );
  const [returnRevision, { loading: returning }] = useMutation(RETURN_HR_KARKUN_DOCUMENT_REVISION, options);
  const [approveRevision, { loading: approving }] = useMutation(
    APPROVE_HR_KARKUN_DOCUMENT_REVISION,
    options
  );

  const isDraft = revision?.status === KarkunDocumentRevisionStatus.DRAFT;
  const isSubmitted = revision?.status === KarkunDocumentRevisionStatus.SUBMITTED;
  const isDocumentActive = document?.status === KarkunDocumentStatus.ACTIVE;
  const editable = !!revision && isDraft && canManageDocuments && isDocumentActive;

  useDynamicBreadcrumbs([
    'HR - Karkuns',
    'Quality',
    'Documents',
    document?.documentNo || 'Document',
    revision?.revisionNo ? `Rev ${revision.revisionNo}` : 'Revision',
  ]);

  // Load the saved text, and again after each save.
  useEffect(() => {
    if (!revision?._id) return;
    const saved = { en: revision.englishContent ?? '', ur: revision.urduContent ?? '' };
    setTexts(saved);
    setSavedTexts(saved);
    setChangedAt({ en: timeOf(revision.englishUpdatedAt), ur: timeOf(revision.urduUpdatedAt) });
  }, [
    revision?._id,
    revision?.version,
    revision?.englishContent,
    revision?.urduContent,
    revision?.englishUpdatedAt,
    revision?.urduUpdatedAt,
  ]);

  useEffect(() => {
    setSummary(revision?.changeSummary ?? '');
  }, [revision?._id, revision?.changeSummary]);

  // Leaving the page stops an update that is still being written.
  useEffect(() => () => updateAborter.current?.abort(), []);

  const dirty = editable && LANGUAGES.some(lang => texts[lang] !== savedTexts[lang]);

  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  // The texts as of this render, so an edit that changes nothing is not counted as a change.
  const textsRef = useRef(texts);
  textsRef.current = texts;

  /** Changes one language's text (typed, or from the AI). */
  const setText = useCallback((lang: KarkunDocumentLanguageValue, next: string) => {
    if (textsRef.current[lang] === next) return;
    textsRef.current = { ...textsRef.current, [lang]: next };
    setTexts(previous => ({ ...previous, [lang]: next }));
    setChangedAt(previous => ({ ...previous, [lang]: Date.now() }));
  }, []);

  /** Puts new text in one language's editor, keeping the old for Undo. */
  const replaceText = useCallback(
    (lang: KarkunDocumentLanguageValue, next: string) => {
      setUndoTexts(previous => ({ ...previous, [lang]: texts[lang] }));
      setText(lang, next);
    },
    [setText, texts]
  );

  const onEnglishChange = useCallback((next: string) => setText(EN, next), [setText]);
  const onUrduChange = useCallback((next: string) => setText(UR, next), [setText]);
  const setBusy = useCallback(
    (lang: KarkunDocumentLanguageValue, busy: boolean) =>
      setAiBusyBy(previous => (previous[lang] === busy ? previous : { ...previous, [lang]: busy })),
    []
  );
  const onEnglishBusy = useCallback((busy: boolean) => setBusy(EN, busy), [setBusy]);
  const onUrduBusy = useCallback((busy: boolean) => setBusy(UR, busy), [setBusy]);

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

  const status = revision.status as KarkunDocumentRevisionStatusValue;
  const variables = { _id: revisionId };
  const text = texts[language];
  const other = otherLanguage(language);
  // The Urdu text was last changed before the English: it may no longer match.
  const urduBehind = !!texts.ur.trim() && !!texts.en.trim() && changedAt.en > changedAt.ur;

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

  const saveText = async () => {
    await saveContent({
      variables: {
        _id: revisionId,
        version: revision.version as number,
        englishContent: texts.en || null,
        urduContent: texts.ur || null,
        // Neither language changed since one was made to match the other.
        inSync: !!changedAt.en && changedAt.en === changedAt.ur,
      },
    });
    setUndoTexts({ en: null, ur: null });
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

  /** The AI brings the other language in line with this one; the result goes into its editor. */
  const updateOtherLanguage = async () => {
    const from = language;
    const to = other;
    const controller = new AbortController();
    updateAborter.current = controller;
    setUpdating(0);
    let result: { content?: string; warning?: string | null } | null = null;
    let failed: string | null = null;
    await postEventStream(
      '/api/hr-karkun-ai/document-translate',
      { documentId, from, source: texts[from], target: texts[to] },
      {
        signal: controller.signal,
        failure: 'The AI could not update the text',
        onError: reason => {
          failed = reason;
        },
        onEvent: event => {
          switch (event.type) {
            case HrKarkunAiDocumentChatEvent.DOCUMENT:
              setUpdating(event.characters ?? 0);
              break;
            case HrKarkunAiDocumentChatEvent.DONE:
              result = event;
              break;
            case HrKarkunAiDocumentChatEvent.ERROR:
              failed = event.error;
              break;
            default:
              break;
          }
        },
      }
    );
    if (updateAborter.current !== controller) return; // Stopped.
    updateAborter.current = null;
    setUpdating(null);
    const done = result as { content?: string; warning?: string | null } | null;
    if (done?.content) {
      replaceText(to, done.content);
      // The two languages now match, so neither is behind the other.
      const matchedAt = Date.now();
      setChangedAt({ en: matchedAt, ur: matchedAt });
      setLanguage(to);
      message.success(`The ${KarkunDocumentLanguageNames[to]} text was updated. Check it before saving.`, 4);
      if (done.warning) message.warning(done.warning, 6);
    } else {
      message.error(failed ?? 'The AI could not update the text. Please try again.', 5);
    }
  };

  const stopUpdating = () => {
    updateAborter.current?.abort();
    updateAborter.current = null;
    setUpdating(null);
  };

  const handleUpdateOther = () => {
    if (!texts[other].trim()) {
      updateOtherLanguage();
      return;
    }
    Modal.confirm({
      title: `Update the ${KarkunDocumentLanguageNames[other]} text?`,
      content: `The AI changes the ${KarkunDocumentLanguageNames[other]} text to say what the ${KarkunDocumentLanguageNames[language]} text says, keeping what already matches. You can undo it until you save.`,
      okText: 'Update',
      onOk: () => {
        updateOtherLanguage();
      },
    });
  };

  /** A reply from Draft with AI that changed one language's text. */
  const handleAiText = (lang: KarkunDocumentLanguageValue) => (next: string, changeSummary: string | null) => {
    replaceText(lang, next);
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
  const showAiPanel = aiDrafting && (editable || LANGUAGES.some(lang => !!texts[lang].trim()));
  const aiBusy = aiBusyBy.en || aiBusyBy.ur;
  const editorBusy = aiBusy || updating !== null;

  const languageLabel = (lang: KarkunDocumentLanguageValue) => {
    const unsaved = editable && texts[lang] !== savedTexts[lang];
    const name = lang === UR ? 'Urdu (optional)' : KarkunDocumentLanguageNames[lang];
    return unsaved ? `${name} •` : name;
  };

  const languageContent = (lang: KarkunDocumentLanguageValue) => {
    if (editable) {
      return (
        <MarkdownEditor
          key={lang}
          value={texts[lang]}
          onChange={lang === EN ? onEnglishChange : onUrduChange}
          readOnly={editorBusy}
          fill
          rtl={lang === UR}
          placeholder={PLACEHOLDERS[lang]}
        />
      );
    }
    if (texts[lang].trim()) {
      return (
        <div className="karkun-revision-content-preview">
          <MarkdownText text={texts[lang]} document rtl={lang === UR} />
        </div>
      );
    }
    return (
      <Empty
        className="karkun-revision-content-empty"
        description={lang === UR ? 'This revision has no Urdu text.' : 'No text yet.'}
      />
    );
  };

  const undoText = undoTexts[language];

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
                  <Tag color={KarkunDocumentRevisionStatusColors[status]}>
                    {KarkunDocumentRevisionStatusNames[status] ?? revision.status}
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
        <div className="karkun-revision-content-split" ref={splitRef} style={splitHeight ? { height: splitHeight } : undefined}>
          <div className="karkun-revision-content-main">
            <div className="karkun-revision-content-toolbar">
              <Segmented
                value={language}
                onChange={value => setLanguage(value as KarkunDocumentLanguageValue)}
                disabled={editorBusy}
                options={LANGUAGES.map(lang => ({ value: lang, label: languageLabel(lang) }))}
              />
              {editable && aiDrafting ? (
                <Space size={8}>
                  {updating !== null ? (
                    <>
                      <span className="karkun-revision-content-hint" style={{ marginTop: 0 }}>
                        Writing the {KarkunDocumentLanguageNames[other]} text…{' '}
                        {updating ? `${updating.toLocaleString('en')} characters` : ''}
                      </span>
                      <Button onClick={stopUpdating}>Stop</Button>
                    </>
                  ) : null}
                  <Button
                    icon={<TranslationOutlined />}
                    loading={updating !== null}
                    disabled={!text.trim() || aiBusy}
                    onClick={handleUpdateOther}
                  >
                    Update {KarkunDocumentLanguageNames[other]} from {KarkunDocumentLanguageNames[language]}
                  </Button>
                </Space>
              ) : null}
            </div>
            {editable && urduBehind ? (
              <Alert
                type="warning"
                showIcon
                style={{ marginBottom: 12 }}
                message="The English text changed after the Urdu text, so the Urdu text may be out of date."
              />
            ) : null}
            {undoText !== null ? (
              <Alert
                type="info"
                showIcon
                style={{ marginBottom: 12 }}
                message={`The ${KarkunDocumentLanguageNames[language]} text was replaced. Check it before saving.`}
                action={
                  <Button
                    size="small"
                    onClick={() => {
                      setText(language, undoText);
                      setUndoTexts(previous => ({ ...previous, [language]: null }));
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
            <div className="karkun-revision-content-body">{languageContent(language)}</div>
          </div>
          {/* One AI sidebar per language, both kept mounted so each keeps its conversation. */}
          {showAiPanel
            ? LANGUAGES.map(lang => (
                <KarkunDocumentAiPanel
                  key={lang}
                  documentId={documentId}
                  language={lang}
                  content={texts[lang]}
                  canDraft={editable}
                  hidden={lang !== language}
                  onApply={handleAiText(lang)}
                  onBusyChange={lang === EN ? onEnglishBusy : onUrduBusy}
                />
              ))
            : null}
        </div>
      ),
    },
  ];

  return (
    <div
      ref={pageRef}
      className={`visitor-form karkun-revision-content-page${
        showAiPanel && activeTab === TAB_CONTENT ? ' karkun-with-ai-chat' : ''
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
        <Button onClick={() => history.push(paths.documentPath(documentId))}>Back</Button>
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
          <Button loading={saving} disabled={!dirty || editorBusy} onClick={handleSave}>
            Save
          </Button>
        ) : null}
        {editable ? (
          <Popconfirm
            title={
              <div style={{ maxWidth: 320 }}>
                Submit this revision for approval? Its text can&apos;t change after this.
                {urduBehind ? (
                  <div style={{ marginTop: 6, color: '#b54708' }}>
                    The Urdu text may be out of date: the English text changed after it.
                  </div>
                ) : null}
              </div>
            }
            okText="Submit"
            cancelText="No"
            disabled={editorBusy}
            onConfirm={handleSubmit}
          >
            <Button type="primary" loading={submitting} disabled={editorBusy}>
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

export default KarkunRevisionContentPage;
