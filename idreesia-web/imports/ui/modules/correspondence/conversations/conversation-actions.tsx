import React, { useRef, useState } from 'react';
import dayjs from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import {
  CheckCircleOutlined,
  EditOutlined,
  FormOutlined,
  MoreOutlined,
  PhoneOutlined,
} from '@ant-design/icons';
import { Button, Checkbox, Dropdown, Form, InputNumber, Modal, Radio, Select, Space } from 'antd';
import { message, modal } from '/imports/ui/antd-feedback';

import {
  FOLLOW_UP_UNITS,
  FollowUpUnit,
  MAX_FOLLOW_UP_COUNT,
  ConversationState,
  PeghamTokenStatus,
  type FollowUpUnitValue,
} from 'meteor/idreesia-common/constants/correspondence';
import type { CorrespondenceConversationQuery } from 'meteor/idreesia-common/types/client-operations';

import {
  CORRESPONDENCE_FILLED_QUESTIONNAIRES,
  CORRESPONDENCE_LIBRARY_RESPONSES_TO_USE,
} from '../common/gql';
import { MessageFields, NoteFields, ResponseFields } from '../common/language-fields';
import { hasText, responseTexts, tabToShow, type Language } from '../common/language-texts';
import useCorrespondenceAccess from '../common/use-correspondence-access';
import { issueCategoryNames, scriptClass } from './display';
import {
  ADD_CORRESPONDENCE_NOTES,
  ADD_CORRESPONDENCE_RESPONSE,
  CHANGE_CORRESPONDENCE_RESPONSE,
  CLOSE_CORRESPONDENCE_CONVERSATION,
  COMPLETE_CORRESPONDENCE_FOLLOW_UP,
  CORRESPONDENCE_QUESTIONNAIRE_OPTIONS,
  DECLINE_CORRESPONDENCE_INFORMATION_REQUEST,
  DELIVER_CORRESPONDENCE_RESPONSE,
  RECORD_CORRESPONDENCE_CALLER_FOLLOW_UP,
  REQUEST_CORRESPONDENCE_INFORMATION,
} from './gql';
import type { TimelineEntry } from './timeline';

type Conversation = NonNullable<CorrespondenceConversationQuery['correspondenceConversationById']>;

interface Props {
  conversation: Conversation;
  /** The entry with the latest response. Left out until the timeline is there. */
  response?: TimelineEntry;
  /** Called after a change that leaves the state as it is, or when one was refused. */
  onChanged: () => void;
  onStateChanged: () => void;
  /** Opens the page to fill in the questionnaires that were requested. */
  onFill: () => void;
}

interface FormValues {
  /** The response, or what the caller said. */
  urduText?: string;
  englishText?: string;
  urduNote?: string;
  englishNote?: string;
  questionnaireIds?: string[];
  isRequired?: boolean;
  assignPeghamToken?: boolean;
  count?: number;
  unit?: FollowUpUnitValue;
  isClosing?: boolean;
}

type ActionName =
  | 'respond'
  | 'edit-response'
  | 'request'
  | 'decline'
  | 'deliver'
  | 'follow-up'
  | 'caller'
  | 'notes'
  | 'close';

/** What each action is called, on its dialog's button, and when it is done. */
const ACTIONS: Record<ActionName, { title: string; okText?: string; done: string }> = {
  respond: { title: 'Add Response', done: 'Response added' },
  'edit-response': { title: 'Edit Response', okText: 'Save', done: 'Response changed' },
  request: {
    title: 'Request Information',
    okText: 'Send Request',
    done: 'Information requested',
  },
  decline: { title: 'Send Back', done: 'Sent back' },
  deliver: { title: 'Response Delivered', okText: 'Confirm', done: 'Response delivered' },
  'follow-up': { title: 'Record Followup', okText: 'Save', done: 'Followup recorded' },
  caller: { title: 'Caller Followed Up', okText: 'Save', done: 'Recorded' },
  notes: { title: 'Add Notes', okText: 'Save', done: 'Notes added' },
  close: { title: 'Close', done: 'Closed' },
};

const RESPONSE_MISSING = 'Please enter the response.';

/** Identifies the response being edited, as someone else can change it meanwhile. */
const editDraftOf = (response?: TimelineEntry) => `edit-response:${response?._id}`;

const dateAfter = (count: number, unit: string) =>
  dayjs()
    .add(count, unit as FollowUpUnitValue)
    .format('DD MMM YYYY');

/** The next step of each state first, and then what else can be done. */
const STATE_ACTIONS: Record<string, ActionName[]> = {
  [ConversationState.PENDING_RESPONSE]: ['respond', 'request', 'caller', 'notes', 'close'],
  // Its next step, filling in the questionnaires, has its own page.
  [ConversationState.INFORMATION_REQUESTED]: ['decline', 'caller', 'notes', 'close'],
  [ConversationState.RESPONSE_AVAILABLE]: ['deliver', 'edit-response', 'caller', 'notes', 'close'],
  [ConversationState.PENDING_FOLLOWUP]: ['follow-up', 'caller', 'notes', 'close'],
  [ConversationState.CLOSED]: [],
};

const ICONS: Partial<Record<ActionName, React.ReactNode>> = {
  respond: <EditOutlined />,
  deliver: <CheckCircleOutlined />,
  'follow-up': <PhoneOutlined />,
};

const NOTE_LABELS: Partial<Record<ActionName, string>> = {
  decline: 'Reason',
  'follow-up': 'Followup notes (optional)',
  notes: 'Notes',
};

/**
 * The state's next step as a button, and the rest in a menu, each with its dialog.
 * Only what the user has the permission for.
 */
const ConversationActions = ({
  conversation,
  response,
  onChanged,
  onStateChanged,
  onFill,
}: Props) => {
  const { _id: conversationId, version, state, followUpAfter, informationRequest } = conversation;
  const personId = conversation.personWithIssue?._id;
  const pendingToken = conversation.peghamTokens.find(
    token => token.status === PeghamTokenStatus.PENDING
  );
  const { canCorrespond, canRespond, canFollowUp } = useCorrespondenceAccess();
  const isAllowed: Record<ActionName, boolean> = {
    respond: canRespond,
    'edit-response': canRespond && !!response && hasText(responseTexts(response)),
    request: canRespond,
    decline: canCorrespond,
    deliver: canCorrespond,
    'follow-up': canFollowUp,
    caller: canCorrespond,
    notes: canCorrespond || canRespond || canFollowUp,
    close: canCorrespond || canRespond,
  };
  const [form] = Form.useForm<FormValues>();
  const isRequired = Form.useWatch('isRequired', form);
  const isClosing = Form.useWatch('isClosing', form);
  const count = Form.useWatch('count', form);
  const unit = Form.useWatch('unit', form);
  const [action, setAction] = useState<ActionName | null>(null);
  // Apart from the action, so that the dialog keeps its content while it closes.
  const [isOpen, setIsOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  // What the dialog that was cancelled is about: what was typed is still there.
  const draftOf = useRef<string | null>(null);
  // Of the response, the message or the note.
  const [tab, setTab] = useState<Language>('urdu');
  const isResponse = action === 'respond' || action === 'edit-response';
  const { data: optionsData, loading: optionsLoading } = useQuery(
    CORRESPONDENCE_QUESTIONNAIRE_OPTIONS,
    { skip: action !== 'request', fetchPolicy: 'cache-and-network' }
  );
  const { data: filledData } = useQuery(CORRESPONDENCE_FILLED_QUESTIONNAIRES, {
    skip: action !== 'request' || !personId,
    variables: { personId: personId ?? '' },
    fetchPolicy: 'cache-and-network',
  });
  const answeredIds = (filledData?.correspondenceFilledQuestionnaires ?? []).map(
    item => item.questionnaireId
  );
  const { data: libraryData } = useQuery(CORRESPONDENCE_LIBRARY_RESPONSES_TO_USE, {
    skip: !isResponse,
    variables: { issueCategoryIds: conversation.issueCategories.map(category => category._id) },
    fetchPolicy: 'cache-and-network',
  });
  const libraryResponses = libraryData?.correspondenceLibraryResponsesToUse ?? [];
  const [respond] = useMutation(ADD_CORRESPONDENCE_RESPONSE);
  const [changeResponse] = useMutation(CHANGE_CORRESPONDENCE_RESPONSE);
  const [requestInformation] = useMutation(REQUEST_CORRESPONDENCE_INFORMATION);
  const [decline] = useMutation(DECLINE_CORRESPONDENCE_INFORMATION_REQUEST);
  const [deliver] = useMutation(DELIVER_CORRESPONDENCE_RESPONSE);
  const [completeFollowUp] = useMutation(COMPLETE_CORRESPONDENCE_FOLLOW_UP);
  const [recordCaller] = useMutation(RECORD_CORRESPONDENCE_CALLER_FOLLOW_UP);
  const [addNotes] = useMutation(ADD_CORRESPONDENCE_NOTES);
  const [close] = useMutation(CLOSE_CORRESPONDENCE_CONVERSATION);

  const isInformationRequested = state === ConversationState.INFORMATION_REQUESTED;
  const stateActions = STATE_ACTIONS[state] ?? [];
  const nextStep = isInformationRequested ? undefined : stateActions[0];
  const names = stateActions.filter(name => isAllowed[name]);
  const mainAction = names.find(name => name === nextStep);
  const otherActions = names.filter(name => name !== mainAction);

  const open = (name: ActionName) => {
    const isEdit = name === 'edit-response';
    // Not what was typed over a response that someone has changed since.
    const draft = isEdit ? editDraftOf(response) : name;
    if (draftOf.current !== draft) {
      const texts = {
        urduText: (isEdit && response?.urduText) || '',
        englishText: (isEdit && response?.englishText) || '',
      };
      form.resetFields();
      form.setFieldsValue({
        ...texts,
        isRequired: isEdit && !!followUpAfter,
        count: (isEdit && followUpAfter?.count) || 1,
        unit: ((isEdit && followUpAfter?.unit) || FollowUpUnit.WEEK) as FollowUpUnitValue,
        isClosing: false,
      });
      setTab(tabToShow(responseTexts(texts), 'urdu'));
    }
    draftOf.current = draft;
    setAction(name);
    setIsOpen(true);
  };

  /** Copies both texts into the response, to change them from there. */
  const pickFromLibrary = (responseId: string | null) => {
    const picked = libraryResponses.find(item => item._id === responseId);
    if (!picked) return;
    const use = () => {
      const texts = { urduText: picked.urduText ?? '', englishText: picked.englishText ?? '' };
      form.setFieldsValue(texts);
      setTab(tabToShow(responseTexts(texts), tab));
    };
    if (!hasText(responseTexts(form.getFieldsValue(['urduText', 'englishText'])))) {
      use();
      return;
    }
    modal.confirm({
      title: `Replace the response with "${picked.name}"?`,
      content: 'What is in both tabs now will be lost.',
      okText: 'Replace',
      onOk: use,
    });
  };

  /** Saves it, and returns whether the state changed. */
  const save = async (name: ActionName, values: FormValues): Promise<boolean> => {
    const note = { urduNote: values.urduNote, englishNote: values.englishNote };
    const variables = { conversationId, ...note, version };
    const enteredAfter =
      values.count && values.unit ? { count: values.count, unit: values.unit } : null;
    switch (name) {
      case 'respond':
      case 'edit-response': {
        const options = {
          variables: {
            conversationId,
            urduText: values.urduText,
            englishText: values.englishText,
            followUpAfter: values.isRequired ? enteredAfter : null,
            assignPeghamToken: !!values.assignPeghamToken,
            version,
          },
        };
        if (name === 'respond') await respond(options);
        else await changeResponse(options);
        return name === 'respond';
      }
      case 'request':
        await requestInformation({
          variables: { ...variables, questionnaireIds: values.questionnaireIds ?? [] },
        });
        return true;
      case 'decline':
        await decline({
          variables: { conversationId, requestId: informationRequest?._id ?? '', ...note },
        });
        return true;
      case 'deliver':
        await deliver({ variables });
        return true;
      case 'follow-up':
        await completeFollowUp({
          variables: {
            ...variables,
            followUpAfter: values.isClosing ? null : enteredAfter,
          },
        });
        return !!values.isClosing;
      case 'caller':
        await recordCaller({
          variables: {
            conversationId,
            urduText: values.urduText,
            englishText: values.englishText,
          },
        });
        return state === ConversationState.PENDING_FOLLOWUP;
      case 'notes':
        await addNotes({ variables: { conversationId, ...note } });
        return false;
      default:
        await close({ variables });
        return true;
    }
  };

  const handleOk = async () => {
    if (!action) return;
    let values: FormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    // Saving would replace a response that this user hasn't seen.
    if (action === 'edit-response' && draftOf.current !== editDraftOf(response)) {
      message.error(
        'The response has changed since you opened it. Copy what you need, then close this and edit it again.',
        8
      );
      onChanged();
      return;
    }
    setSaving(true);
    try {
      const hasStateChanged = await save(action, values);
      message.success(ACTIONS[action].done, 2);
      draftOf.current = null;
      setIsOpen(false);
      if (hasStateChanged) onStateChanged();
      else onChanged();
    } catch (error) {
      // What was typed stays, to try again or copy it.
      message.error((error as Error).message, 5);
      onChanged();
    } finally {
      setSaving(false);
    }
  };

  /** What was typed stays, for when it is opened again. */
  const handleCancel = () => {
    setIsOpen(false);
  };

  const describe = () => {
    switch (action) {
      case 'decline':
        return 'This sends it back without the information that was requested.';
      case 'deliver':
        return followUpAfter
          ? `Confirm that the response was given to the person. This will then be followed up on ${dateAfter(
              followUpAfter.count,
              followUpAfter.unit
            )}.`
          : 'Confirm that the response was given to the person. This will then be closed, as no followup is required.';
      case 'caller':
        return state === ConversationState.PENDING_FOLLOWUP
          ? 'This will wait for a response again, instead of the followup.'
          : null;
      case 'close':
        return "Nothing more can be added, and it can't be opened again. If the person gets in touch again, start a new conversation.";
      default:
        return null;
    }
  };

  const durationFields = (
    <Space>
      <Form.Item
        name="count"
        noStyle
        rules={[{ required: true, message: 'Please enter a number.' }]}
      >
        <InputNumber aria-label="Number" min={1} max={MAX_FOLLOW_UP_COUNT} precision={0} />
      </Form.Item>
      <Form.Item name="unit" noStyle>
        <Select
          aria-label="Unit"
          style={{ width: 120 }}
          options={FOLLOW_UP_UNITS.map(unit => ({ value: unit, label: `${unit}s` }))}
        />
      </Form.Item>
    </Space>
  );

  const description = describe();
  const isNoteRequired = action === 'decline' || action === 'notes';
  const hasNote =
    isNoteRequired ||
    action === 'follow-up' ||
    action === 'request' ||
    action === 'deliver' ||
    action === 'close';

  return (
    <>
      <Space size={8}>
        {isInformationRequested && canCorrespond ? (
          <Button type="primary" icon={<FormOutlined />} onClick={onFill}>
            Fill Questionnaires
          </Button>
        ) : null}
        {mainAction ? (
          <Button type="primary" icon={ICONS[mainAction]} onClick={() => open(mainAction)}>
            {ACTIONS[mainAction].title}
          </Button>
        ) : null}
        {otherActions.length ? (
          <Dropdown
            trigger={['click']}
            placement="bottomRight"
            menu={{
              items: otherActions.map(name => ({ key: name, label: ACTIONS[name].title })),
              onClick: ({ key }) => open(key as ActionName),
            }}
          >
            <Button icon={<MoreOutlined />}>More</Button>
          </Dropdown>
        ) : null}
      </Space>
      <Modal
        title={action ? `${ACTIONS[action].title}: ${issueCategoryNames(conversation)}` : ''}
        open={isOpen}
        width={760}
        okText={action ? (ACTIONS[action].okText ?? ACTIONS[action].title) : 'Save'}
        confirmLoading={saving}
        onOk={handleOk}
        onCancel={handleCancel}
        forceRender
      >
        <Form form={form} layout="vertical" style={{ width: '100%' }}>
          {description ? <p>{description}</p> : null}
          {isResponse ? (
            <>
              {libraryResponses.length ? (
                <Form.Item label="Response library">
                  <Select
                    aria-label="Response library"
                    showSearch={{
                      filterOption: (input, option) =>
                        !!option?.search.includes(input.trim().toLowerCase()),
                    }}
                    value={null}
                    placeholder="Start from a response in the library"
                    options={libraryResponses.map(item => ({
                      value: item._id,
                      label: item.name,
                      search: `${item.name}\n${item.urduText ?? ''}\n${item.englishText ?? ''}`.toLowerCase(),
                      excerpt: (item.urduText || item.englishText || '')
                        .replace(/[\\*#>`|~]/g, '')
                        .slice(0, 100),
                    }))}
                    optionRender={({ data }) => (
                      <>
                        <div dir="auto">{data.label}</div>
                        <div
                          dir="auto"
                          className={`correspondence-meta correspondence-excerpt ${scriptClass(data.excerpt)}`}
                        >
                          {data.excerpt}
                        </div>
                      </>
                    )}
                    onChange={pickFromLibrary}
                  />
                </Form.Item>
              ) : null}
              <Form.Item label="Response" required>
                <ResponseFields
                  tab={tab}
                  onTabChange={setTab}
                  missingMessage={RESPONSE_MISSING}
                  disabled={saving}
                  minHeight={140}
                  editorClassName="correspondence-dialog-editor"
                  transcribeKey={`${conversationId}:${action}`}
                />
              </Form.Item>
              {pendingToken ? (
                <Form.Item label="Pegham token">
                  {pendingToken.tokenNumber} is pending for this conversation.
                </Form.Item>
              ) : (
                <Form.Item
                  name="assignPeghamToken"
                  valuePropName="checked"
                  extra="Its number is added to the end of the response when you save."
                >
                  <Checkbox>Assign a Pegham token</Checkbox>
                </Form.Item>
              )}
              <Form.Item name="isRequired" label="After the response is delivered">
                <Radio.Group
                  options={[
                    { value: false, label: 'No followup required' },
                    { value: true, label: 'Followup required' },
                  ]}
                />
              </Form.Item>
              {isRequired ? (
                <Form.Item label="How long after the delivery" required>
                  {durationFields}
                </Form.Item>
              ) : null}
            </>
          ) : null}
          {action === 'request' ? (
            <Form.Item
              name="questionnaireIds"
              label="Questionnaires to fill in with the person"
              rules={[{ required: true, message: 'Please pick a questionnaire.' }]}
            >
              <Select
                mode="multiple"
                optionFilterProp="label"
                loading={optionsLoading}
                notFoundContent="There are no questionnaires with active questions."
                options={(optionsData?.correspondenceQuestionnaireOptions ?? []).map(item => ({
                  value: item._id,
                  label: item.name,
                }))}
                optionRender={option => (
                  <>
                    <div>{option.label}</div>
                    {answeredIds.includes(option.value as string) ? (
                      <div className="correspondence-meta">Already answered by this person</div>
                    ) : null}
                  </>
                )}
              />
            </Form.Item>
          ) : null}
          {action === 'caller' ? (
            <Form.Item
              label="Message (optional)"
              extra="Leave it empty to record only that the person called again."
            >
              <MessageFields
                tab={tab}
                onTabChange={setTab}
                disabled={saving}
                minHeight={140}
                editorClassName="correspondence-dialog-editor"
                transcribeKey={`${conversationId}:${action}`}
              />
            </Form.Item>
          ) : null}
          {hasNote ? (
            <Form.Item
              label={(action && NOTE_LABELS[action]) ?? 'Note (optional)'}
              required={isNoteRequired}
            >
              <NoteFields
                tab={tab}
                onTabChange={setTab}
                subject={action === 'decline' ? 'reason' : 'note'}
                missingMessage={isNoteRequired ? 'Please fill this in.' : undefined}
                disabled={saving}
                minHeight={action === 'notes' ? 140 : 90}
                editorClassName="correspondence-dialog-editor"
                transcribeKey={`${conversationId}:${action}`}
              />
            </Form.Item>
          ) : null}
          {action === 'follow-up' ? (
            <>
              <Form.Item name="isClosing" label="What next">
                <Radio.Group
                  options={[
                    { value: false, label: 'Follow up again' },
                    { value: true, label: 'Close' },
                  ]}
                />
              </Form.Item>
              {isClosing ? null : (
                <Form.Item
                  label="How long until the next followup"
                  required
                  extra={count && unit ? `It will be on ${dateAfter(count, unit)}.` : null}
                >
                  {durationFields}
                </Form.Item>
              )}
            </>
          ) : null}
        </Form>
      </Modal>
    </>
  );
};

export default ConversationActions;
