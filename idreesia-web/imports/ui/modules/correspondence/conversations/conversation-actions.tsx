import React, { useRef, useState } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import {
  CheckCircleOutlined,
  EditOutlined,
  FormOutlined,
  MoreOutlined,
  PhoneOutlined,
  RedoOutlined,
} from '@ant-design/icons';
import {
  Button,
  DatePicker,
  Dropdown,
  Form,
  Input,
  InputNumber,
  Modal,
  Radio,
  Select,
  Space,
} from 'antd';
import { message, modal } from '/imports/ui/antd-feedback';

import {
  FOLLOW_UP_UNITS,
  FollowUpUnit,
  MAX_FOLLOW_UP_COUNT,
  MAX_CONVERSATION_MESSAGE_LENGTH,
  MAX_CONVERSATION_NOTE_LENGTH,
  ConversationState,
  type FollowUpUnitValue,
} from 'meteor/idreesia-common/constants/correspondence';
import { escapeMarkdown } from 'meteor/idreesia-common/utilities/correspondence-questions';
import type { CorrespondenceConversationQuery } from 'meteor/idreesia-common/types/client-operations';
import { MarkdownEditor } from '/imports/ui/modules/helpers/controls';

import { CORRESPONDENCE_LIBRARY_RESPONSES_TO_USE } from '../common/gql';
import { scriptClass, startsInUrdu } from './display';
import {
  ADD_CORRESPONDENCE_NOTES,
  ADD_CORRESPONDENCE_RESPONSE,
  CLOSE_CORRESPONDENCE_CONVERSATION,
  COMPLETE_CORRESPONDENCE_FOLLOW_UP,
  CORRESPONDENCE_QUESTIONNAIRE_OPTIONS,
  DECLINE_CORRESPONDENCE_INFORMATION_REQUEST,
  DELIVER_CORRESPONDENCE_RESPONSE,
  RECORD_CORRESPONDENCE_CALLER_FOLLOW_UP,
  REOPEN_CORRESPONDENCE_CONVERSATION,
  REQUEST_CORRESPONDENCE_INFORMATION,
  RETURN_CORRESPONDENCE_RESPONSE,
} from './gql';

type Conversation = NonNullable<CorrespondenceConversationQuery['correspondenceConversationById']>;

interface Props {
  conversation: Conversation;
  /** The questionnaires the person has answered before. */
  answeredIds: string[];
  /** Called after a change that leaves the state as it is, or when one was refused. */
  onChanged: () => void;
  onStateChanged: () => void;
  /** Opens the page to fill in the questionnaires that were requested. */
  onFill: () => void;
}

interface FormValues {
  text?: string;
  note?: string;
  questionnaireIds?: string[];
  isRequired?: boolean;
  count?: number;
  unit?: FollowUpUnitValue;
  isClosing?: boolean;
  nextDate?: Dayjs;
}

type ActionName =
  | 'respond'
  | 'request'
  | 'decline'
  | 'deliver'
  | 'return'
  | 'follow-up'
  | 'caller'
  | 'notes'
  | 'close'
  | 'reopen';

/** What each action is called, on its dialog's button, and when it is done. */
const ACTIONS: Record<ActionName, { title: string; okText?: string; done: string }> = {
  respond: { title: 'Add Response', done: 'Response added' },
  request: {
    title: 'Request Information',
    okText: 'Send Request',
    done: 'Information requested',
  },
  decline: { title: 'Send Back', done: 'Sent back' },
  deliver: { title: 'Response Delivered', okText: 'Confirm', done: 'Response delivered' },
  return: { title: 'Send Back', done: 'Sent back' },
  'follow-up': { title: 'Record Followup', okText: 'Save', done: 'Followup recorded' },
  caller: { title: 'Caller Followed Up', okText: 'Save', done: 'Recorded' },
  notes: { title: 'Add Notes', okText: 'Save', done: 'Notes added' },
  close: { title: 'Close', done: 'Closed' },
  reopen: { title: 'Reopen', done: 'Reopened' },
};

/** The next step of each state first, and then what else can be done. */
const STATE_ACTIONS: Record<string, ActionName[]> = {
  [ConversationState.PENDING_RESPONSE]: [
    'respond',
    'request',
    'caller',
    'notes',
    'close',
  ],
  // Its next step, filling in the questionnaires, has its own page.
  [ConversationState.INFORMATION_REQUESTED]: ['decline', 'caller', 'notes', 'close'],
  [ConversationState.RESPONSE_AVAILABLE]: [
    'deliver',
    'return',
    'caller',
    'notes',
    'close',
  ],
  [ConversationState.PENDING_FOLLOWUP]: ['follow-up', 'caller', 'notes', 'close'],
  [ConversationState.CLOSED]: ['reopen', 'caller'],
};

const ICONS: Partial<Record<ActionName, React.ReactNode>> = {
  respond: <EditOutlined />,
  deliver: <CheckCircleOutlined />,
  'follow-up': <PhoneOutlined />,
  reopen: <RedoOutlined />,
};

const NOTE_LABELS: Partial<Record<ActionName, string>> = {
  decline: 'Reason',
  return: 'What to change',
  'follow-up': 'Followup notes',
  notes: 'Notes',
};

/** The state's next step as a button, and the rest in a menu, each with its dialog. */
const ConversationActions = ({
  conversation,
  answeredIds,
  onChanged,
  onStateChanged,
  onFill,
}: Props) => {
  const { _id: conversationId, version, state, followUpAfter, informationRequest } = conversation;
  const currentCategoryId = conversation.issueCategory?._id;
  const [form] = Form.useForm<FormValues>();
  const text = Form.useWatch('text', form);
  const note = Form.useWatch('note', form);
  const isRequired = Form.useWatch('isRequired', form);
  const isClosing = Form.useWatch('isClosing', form);
  const [action, setAction] = useState<ActionName | null>(null);
  // Apart from the action, so that the dialog keeps its content while it closes.
  const [isOpen, setIsOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  // The action whose dialog was cancelled: what was typed is still there.
  const draftOf = useRef<ActionName | null>(null);
  const { data: optionsData, loading: optionsLoading } = useQuery(
    CORRESPONDENCE_QUESTIONNAIRE_OPTIONS,
    { skip: action !== 'request', fetchPolicy: 'cache-and-network' }
  );
  const { data: libraryData } = useQuery(CORRESPONDENCE_LIBRARY_RESPONSES_TO_USE, {
    skip: action !== 'respond' || !currentCategoryId,
    variables: { issueCategoryId: currentCategoryId ?? '' },
    fetchPolicy: 'cache-and-network',
  });
  const libraryResponses = libraryData?.correspondenceLibraryResponsesToUse ?? [];
  const [respond] = useMutation(ADD_CORRESPONDENCE_RESPONSE);
  const [requestInformation] = useMutation(REQUEST_CORRESPONDENCE_INFORMATION);
  const [decline] = useMutation(DECLINE_CORRESPONDENCE_INFORMATION_REQUEST);
  const [deliver] = useMutation(DELIVER_CORRESPONDENCE_RESPONSE);
  const [returnResponse] = useMutation(RETURN_CORRESPONDENCE_RESPONSE);
  const [completeFollowUp] = useMutation(COMPLETE_CORRESPONDENCE_FOLLOW_UP);
  const [recordCaller] = useMutation(RECORD_CORRESPONDENCE_CALLER_FOLLOW_UP);
  const [addNotes] = useMutation(ADD_CORRESPONDENCE_NOTES);
  const [close] = useMutation(CLOSE_CORRESPONDENCE_CONVERSATION);
  const [reopen] = useMutation(REOPEN_CORRESPONDENCE_CONVERSATION);

  const isInformationRequested = state === ConversationState.INFORMATION_REQUESTED;
  const names = STATE_ACTIONS[state] ?? [];
  const mainAction = isInformationRequested ? undefined : names[0];

  const open = (name: ActionName) => {
    if (draftOf.current !== name) {
      form.resetFields();
      form.setFieldsValue({
        // Kept from a response that was sent back.
        isRequired: !!followUpAfter,
        count: followUpAfter?.count ?? 1,
        unit: (followUpAfter?.unit as FollowUpUnitValue | undefined) ?? FollowUpUnit.WEEK,
        isClosing: false,
      });
    }
    draftOf.current = name;
    setAction(name);
    setIsOpen(true);
  };

  /** Copies it into the response, to change it from there. */
  const pickFromLibrary = (responseId: string | null) => {
    const picked = libraryResponses.find(response => response._id === responseId);
    if (!picked) return;
    const use = () => form.setFieldsValue({ text: picked.text });
    if (!form.getFieldValue('text')?.trim()) {
      use();
      return;
    }
    modal.confirm({
      title: `Replace the response with "${picked.name}"?`,
      content: 'What is in the box now will be lost.',
      okText: 'Replace',
      onOk: use,
    });
  };

  /** Saves it, and returns whether the state changed. */
  const save = async (name: ActionName, values: FormValues): Promise<boolean> => {
    const variables = { conversationId, note: values.note, version };
    const reason = values.note ?? '';
    switch (name) {
      case 'respond':
        await respond({
          variables: {
            conversationId,
            text: values.text ?? '',
            followUpAfter:
              values.isRequired && values.count && values.unit
                ? { count: values.count, unit: values.unit }
                : null,
            version,
          },
        });
        return true;
      case 'request':
        await requestInformation({
          variables: { ...variables, questionnaireIds: values.questionnaireIds ?? [] },
        });
        return true;
      case 'decline':
        await decline({
          variables: { conversationId, requestId: informationRequest?._id ?? '', note: reason },
        });
        return true;
      case 'deliver':
        await deliver({ variables });
        return true;
      case 'return':
        await returnResponse({ variables: { ...variables, note: reason } });
        return true;
      case 'follow-up':
        await completeFollowUp({
          variables: {
            ...variables,
            note: reason,
            nextDate:
              values.isClosing || !values.nextDate
                ? null
                : String(values.nextDate.endOf('day').valueOf()),
          },
        });
        return !!values.isClosing;
      case 'caller':
        await recordCaller({
          variables: { conversationId, text: escapeMarkdown(values.text?.trim() ?? '') || null },
        });
        return state === ConversationState.PENDING_FOLLOWUP || state === ConversationState.CLOSED;
      case 'notes':
        await addNotes({ variables: { conversationId, notes: reason } });
        return false;
      case 'close':
        await close({ variables });
        return true;
      default:
        await reopen({ variables });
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

  const describe = () => {
    switch (action) {
      case 'decline':
        return 'This sends it back without the information that was requested.';
      case 'deliver':
        return followUpAfter
          ? `Confirm that the response was given to the person. This will then be followed up on ${dayjs()
              .add(followUpAfter.count, followUpAfter.unit as FollowUpUnitValue)
              .format('DD MMM YYYY')}.`
          : 'Confirm that the response was given to the person. This will then be closed, as no followup is required.';
      case 'caller':
        if (state === ConversationState.CLOSED) return 'This is closed. It will be reopened.';
        return state === ConversationState.PENDING_FOLLOWUP
          ? 'This will wait for a response again, instead of the followup.'
          : null;
      case 'close':
        return 'Nothing more can be added until it is reopened. That also happens when the person calls about it again.';
      default:
        return null;
    }
  };

  const description = describe();
  const isNoteRequired =
    action === 'decline' || action === 'return' || action === 'follow-up' || action === 'notes';
  const hasNote =
    isNoteRequired ||
    action === 'request' ||
    action === 'deliver' ||
    action === 'close' ||
    action === 'reopen';

  return (
    <>
      <Space size={8}>
        {isInformationRequested ? (
          <Button type="primary" icon={<FormOutlined />} onClick={onFill}>
            Fill Questionnaires
          </Button>
        ) : null}
        {mainAction ? (
          <Button type="primary" icon={ICONS[mainAction]} onClick={() => open(mainAction)}>
            {ACTIONS[mainAction].title}
          </Button>
        ) : null}
        <Dropdown
          trigger={['click']}
          placement="bottomRight"
          menu={{
            items: names
              .filter(name => name !== mainAction)
              .map(name => ({ key: name, label: ACTIONS[name].title })),
            onClick: ({ key }) => open(key as ActionName),
          }}
        >
          <Button icon={<MoreOutlined />}>More</Button>
        </Dropdown>
      </Space>
      <Modal
        title={action ? `${ACTIONS[action].title}: ${conversation.issueCategory?.name}` : ''}
        open={isOpen}
        width={action === 'respond' ? 760 : undefined}
        okText={action ? (ACTIONS[action].okText ?? ACTIONS[action].title) : 'Save'}
        confirmLoading={saving}
        onOk={handleOk}
        onCancel={() => setIsOpen(false)}
        forceRender
      >
        <Form form={form} layout="vertical" style={{ width: '100%' }}>
          {description ? <p>{description}</p> : null}
          {action === 'respond' ? (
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
                    options={libraryResponses.map(response => ({
                      value: response._id,
                      label: response.name,
                      search: `${response.name}\n${response.text}`.toLowerCase(),
                      excerpt: response.text.replace(/[\\*#>`|~]/g, '').slice(0, 100),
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
              <Form.Item
                name="text"
                label="Response"
                rules={[
                  { required: true, whitespace: true, message: 'Please enter the response.' },
                ]}
              >
                <MarkdownEditor
                  className="correspondence-response-editor"
                  placeholder="What to tell the person"
                  minHeight={140}
                  rtl={startsInUrdu(text)}
                />
              </Form.Item>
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
                  <Space>
                    <Form.Item
                      name="count"
                      noStyle
                      rules={[{ required: true, message: 'Please enter a number.' }]}
                    >
                      <InputNumber
                        aria-label="Number"
                        min={1}
                        max={MAX_FOLLOW_UP_COUNT}
                        precision={0}
                      />
                    </Form.Item>
                    <Form.Item name="unit" noStyle>
                      <Select
                        aria-label="Unit"
                        style={{ width: 120 }}
                        options={FOLLOW_UP_UNITS.map(unit => ({ value: unit, label: `${unit}s` }))}
                      />
                    </Form.Item>
                  </Space>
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
              name="text"
              label="Message (optional)"
              extra="Leave it empty to record only that the person called again."
            >
              <Input.TextArea
                dir="auto"
                className={scriptClass(text)}
                rows={4}
                placeholder="What the person said"
                maxLength={MAX_CONVERSATION_MESSAGE_LENGTH}
              />
            </Form.Item>
          ) : null}
          {hasNote ? (
            <Form.Item
              name="note"
              label={(action && NOTE_LABELS[action]) ?? 'Note (optional)'}
              rules={
                isNoteRequired
                  ? [{ required: true, whitespace: true, message: 'Please fill this in.' }]
                  : []
              }
            >
              <Input.TextArea
                dir="auto"
                className={scriptClass(note)}
                rows={action === 'notes' ? 5 : 3}
                maxLength={MAX_CONVERSATION_NOTE_LENGTH}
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
                  name="nextDate"
                  label="Next followup date"
                  rules={[{ required: true, message: 'Please pick a date.' }]}
                >
                  <DatePicker
                    format="DD MMM YYYY"
                    style={{ width: '100%' }}
                    disabledDate={date => !date.isAfter(dayjs(), 'day')}
                  />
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
