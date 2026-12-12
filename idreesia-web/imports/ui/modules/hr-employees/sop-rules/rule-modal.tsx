import React, { useEffect, useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { ExperimentOutlined } from '@ant-design/icons';
import { Alert, Button, Form, Input, InputNumber, Modal, Radio, Select } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { NCR_SEVERITIES, NcrSeverityNames } from 'meteor/idreesia-common/constants/hr/qms';
import {
  SOP_CHECK_TYPES,
  SopCheckParams,
  SopCheckTypeNames,
  SopRuleKind,
  SopRuleKindNames,
  SopRuleStatus,
  type SopCheckTypeValue,
} from 'meteor/idreesia-common/constants/hr/sop-rules';
import type { HrSopRuleInput } from 'meteor/idreesia-common/types/graphql';

import { CREATE_HR_SOP_RULES, SOP_REFETCH_QUERIES, TEST_HR_SOP_RULE, UPDATE_HR_SOP_RULE } from './gql';
import type { RuleParams } from './sop-tags';
import { useNameLookups } from './use-name-lookups';

/** A rule as the modal edits it: a saved rule (with _id) or new values. */
export interface EditableRule {
  _id?: string | null;
  version?: number | null;
  status?: string | null;
  title?: string | null;
  clause?: string | null;
  description?: string | null;
  kind?: string | null;
  checkType?: string | null;
  params?: RuleParams | null;
  collection?: string | null;
  pipeline?: string | null;
}

interface FormValues {
  title: string;
  clause?: string;
  description?: string;
  kind: string;
  checkType?: string;
  jobIds?: string[];
  documentId?: string;
  courseId?: string;
  months?: number | null;
  days?: number | null;
  withinDays?: number | null;
  severity?: string;
  collection?: string;
  pipeline?: string;
}

interface Props {
  open: boolean;
  documentId: string;
  rule?: EditableRule | null;
  onClose(): void;
}

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

const toInput = (values: FormValues): HrSopRuleInput => ({
  title: values.title,
  clause: values.clause || null,
  description: values.description || null,
  kind: values.kind,
  ...(values.kind === SopRuleKind.QUERY
    ? { collection: values.collection || null, pipeline: values.pipeline || null }
    : {
        checkType: values.checkType || null,
        params: {
          jobIds: values.jobIds?.length ? values.jobIds : null,
          documentId: values.documentId || null,
          courseId: values.courseId || null,
          months: values.months ?? null,
          days: values.days ?? null,
          withinDays: values.withinDays ?? null,
          severity: values.severity || null,
        },
      }),
});

/** Adds a rule to an SOP by hand, or changes one. An approved rule goes back to draft. */
const RuleModal = ({ open, documentId, rule, onClose }: Props) => {
  const [form] = Form.useForm<FormValues>();
  const { jobs, courses, documents } = useNameLookups();
  const [test, setTest] = useState<{ count: number; sample: string[] } | null>(null);
  const options = { refetchQueries: SOP_REFETCH_QUERIES };
  const [createRules, { loading: creating }] = useMutation(CREATE_HR_SOP_RULES, options);
  const [updateRule, { loading: updating }] = useMutation(UPDATE_HR_SOP_RULE, options);
  const [testRule, { loading: testing }] = useMutation(TEST_HR_SOP_RULE);
  const isNew = !rule?._id;

  const kind = Form.useWatch('kind', form);
  const checkType = Form.useWatch('checkType', form) as SopCheckTypeValue | undefined;
  const used = new Set(checkType ? SopCheckParams[checkType] ?? [] : []);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    setTest(null);
    const params = rule?.params ?? {};
    form.setFieldsValue({
      title: rule?.title ?? '',
      clause: rule?.clause ?? '',
      description: rule?.description ?? '',
      kind: rule?.kind ?? SopRuleKind.CHECK,
      checkType: rule?.checkType ?? undefined,
      jobIds: (params.jobIds ?? []).filter(Boolean) as string[],
      documentId: params.documentId ?? undefined,
      courseId: params.courseId ?? undefined,
      months: params.months ?? null,
      days: params.days ?? null,
      withinDays: params.withinDays ?? null,
      severity: params.severity ?? undefined,
      collection: rule?.collection ?? '',
      pipeline: rule?.pipeline ?? '',
    });
  }, [open, rule, form]);

  const readValues = async () => {
    try {
      return await form.validateFields();
    } catch {
      return null;
    }
  };

  const handleTest = async () => {
    const values = await readValues();
    if (!values) return;
    try {
      const result = await testRule({ variables: { documentId, values: toInput(values) } });
      const data = result.data?.testHrSopRule;
      setTest({
        count: data?.count ?? 0,
        sample: (data?.sample ?? []).filter(Boolean) as string[],
      });
    } catch (error) {
      setTest(null);
      message.error((error as Error).message, 6);
    }
  };

  const handleSave = async () => {
    const values = await readValues();
    if (!values) return;
    try {
      if (isNew) {
        await createRules({ variables: { documentId, rules: [toInput(values)], fromAi: false } });
        message.success('Rule added as a draft', 2);
      } else {
        await updateRule({
          variables: { _id: rule._id as string, version: rule.version as number, values: toInput(values) },
        });
        message.success('Rule saved', 2);
      }
      onClose();
    } catch (error) {
      message.error((error as Error).message, 6);
    }
  };

  return (
    <Modal
      title={isNew ? 'New Rule' : 'Edit Rule'}
      open={open}
      width={760}
      okText={isNew ? 'Add' : 'Save'}
      confirmLoading={creating || updating}
      onOk={handleSave}
      onCancel={onClose}
      forceRender
      footer={(originNode) => (
        <>
          <Button icon={<ExperimentOutlined />} loading={testing} onClick={handleTest}>
            Test
          </Button>
          {originNode}
        </>
      )}
    >
      {!isNew && rule?.status === SopRuleStatus.APPROVED ? (
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
          message="Saving a change sends this rule back to draft, to be approved again. Its findings are removed until then."
        />
      ) : null}
      <Form form={form} layout="horizontal" style={{ width: '100%' }} onValuesChange={() => setTest(null)}>
        <Form.Item
          name="title"
          label="Title"
          rules={[{ required: true, message: 'Please give the rule a title.' }]}
          {...formItemLayout}
        >
          <Input maxLength={200} />
        </Form.Item>
        <Form.Item name="clause" label="SOP Text" extra="The part of the SOP the rule comes from." {...formItemLayout}>
          <Input.TextArea rows={2} maxLength={2000} />
        </Form.Item>
        <Form.Item name="description" label="What It Checks" {...formItemLayout}>
          <Input.TextArea rows={2} maxLength={2000} />
        </Form.Item>
        <Form.Item name="kind" label="Checked By" {...formItemLayout}>
          <Radio.Group
            options={[SopRuleKind.CHECK, SopRuleKind.QUERY].map(value => ({
              value,
              label: SopRuleKindNames[value],
            }))}
          />
        </Form.Item>
        {kind === SopRuleKind.QUERY ? (
          <>
            <Form.Item
              name="collection"
              label="Collection"
              rules={[{ required: true, message: 'Please give the collection the query reads.' }]}
              {...formItemLayout}
            >
              <Input placeholder="e.g. hr-employee-competences" />
            </Form.Item>
            <Form.Item
              name="pipeline"
              label="Pipeline"
              rules={[{ required: true, message: 'Please give the pipeline.' }]}
              extra="A JSON array of aggregation stages. Each result row is a finding: _id identifies it; label, details and personId are shown when present."
              {...formItemLayout}
            >
              <Input.TextArea rows={10} className="sop-rule-pipeline" spellCheck={false} />
            </Form.Item>
          </>
        ) : (
          <>
            <Form.Item
              name="checkType"
              label="Check"
              rules={[{ required: true, message: 'Please choose the check.' }]}
              {...formItemLayout}
            >
              <Select
                options={SOP_CHECK_TYPES.map(value => ({ value, label: SopCheckTypeNames[value] }))}
              />
            </Form.Item>
            {used.has('courseId') ? (
              <Form.Item
                name="courseId"
                label="Training Course"
                rules={[{ required: true, message: 'Please choose the course.' }]}
                {...formItemLayout}
              >
                <Select showSearch optionFilterProp="label" options={courses} />
              </Form.Item>
            ) : null}
            {used.has('months') ? (
              <Form.Item
                name="months"
                label="Every (Months)"
                rules={[{ required: true, message: 'Please enter the months.' }]}
                {...formItemLayout}
              >
                <InputNumber min={1} max={120} precision={0} />
              </Form.Item>
            ) : null}
            {used.has('days') ? (
              <Form.Item
                name="days"
                label="Open For (Days)"
                rules={[{ required: true, message: 'Please enter the days.' }]}
                {...formItemLayout}
              >
                <InputNumber min={1} max={3650} precision={0} />
              </Form.Item>
            ) : null}
            {used.has('withinDays') ? (
              <Form.Item
                name="withinDays"
                label="Days Before End"
                rules={[{ required: true, message: 'Please enter the days (0 once it has ended).' }]}
                {...formItemLayout}
              >
                <InputNumber min={0} max={365} precision={0} />
              </Form.Item>
            ) : null}
            {used.has('severity') ? (
              <Form.Item name="severity" label="Severity" {...formItemLayout}>
                <Select
                  allowClear
                  placeholder="Any severity"
                  options={NCR_SEVERITIES.map(value => ({ value, label: NcrSeverityNames[value] }))}
                />
              </Form.Item>
            ) : null}
            {used.has('documentId') ? (
              <Form.Item name="documentId" label="Document" {...formItemLayout}>
                <Select
                  allowClear
                  showSearch
                  optionFilterProp="label"
                  placeholder="This SOP"
                  options={documents}
                />
              </Form.Item>
            ) : null}
            {used.has('jobIds') ? (
              <Form.Item name="jobIds" label="Jobs" {...formItemLayout}>
                <Select
                  mode="multiple"
                  allowClear
                  optionFilterProp="label"
                  placeholder="All jobs"
                  options={jobs}
                />
              </Form.Item>
            ) : null}
          </>
        )}
      </Form>
      {test ? (
        <Alert
          type={test.count ? 'warning' : 'success'}
          showIcon
          message={test.count ? `Finds ${test.count} today.` : 'Finds nothing today.'}
          description={
            test.sample.length ? (
              <ul className="sop-rule-sample">
                {test.sample.map(item => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null
          }
        />
      ) : null}
    </Modal>
  );
};

export default RuleModal;
