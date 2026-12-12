import React, { useCallback, useEffect, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Collapse,
  Empty,
  Form,
  Input,
  InputNumber,
  Select,
  Space,
  Spin,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { Permissions } from 'meteor/idreesia-common/constants';
import { useBreadcrumbs, useLoggedInUser } from 'meteor/idreesia-common/hooks/common';
import type { HrAiSettingsInput } from 'meteor/idreesia-common/types/client-operations';
import { FormButtonsSaveCancel } from '/imports/ui/modules/helpers/fields';

import AiUsageSummary from './ai-usage-summary';
import { HR_AI_SETTINGS, UPDATE_HR_AI_SETTINGS } from './gql';

type Values = HrAiSettingsInput;

const stripTypename = <T,>(value: T): T => JSON.parse(JSON.stringify(value), (key, v) => (key === '__typename' ? undefined : v));

/**
 * Admin → Configuration → AI Settings: which DigitalOcean models the HR AI
 * features use and what they cost, the monthly budgets and the query limits.
 * Below the form, this month's spend.
 */
const AiSettingsPage = () => {
  useBreadcrumbs(['Admin', 'Configuration', 'AI Settings']);
  const { user } = useLoggedInUser();
  const canManage =
    !!user?.isSuperAdmin ||
    ((user?.permissions ?? []) as string[]).includes(Permissions.ADMIN_MANAGE_AI_SETTINGS);

  const [form] = Form.useForm<Values>();
  const [touched, setTouched] = useState(false);
  const { data, loading } = useQuery(HR_AI_SETTINGS);
  const [updateSettings, { loading: saving }] = useMutation(UPDATE_HR_AI_SETTINGS);
  const settings = data?.hrAiSettings;
  const models = (Form.useWatch('models', form) ?? []) as Values['models'];

  const loadSettings = useCallback(() => {
    if (!settings) return;
    const values: Partial<typeof settings> = stripTypename(settings);
    delete values.updatedAt;
    delete values.updatedBy;
    form.resetFields();
    form.setFieldsValue(values as unknown as Values);
    setTouched(false);
  }, [settings, form]);

  useEffect(loadSettings, [loadSettings]);

  if (loading) {
    return (
      <div className="ai-settings-spin">
        <Spin size="large" />
      </div>
    );
  }
  if (!settings) return <Empty description="The AI settings could not be loaded." />;

  const modelOptions = models
    .filter(model => model?.id)
    .map(model => ({ value: model.id, label: model.name ? `${model.name} (${model.id})` : model.id }));

  const handleFinish = async (values: Values) => {
    try {
      await updateSettings({ variables: { values } });
      message.success('AI settings saved', 2);
      setTouched(false);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  const money = { min: 0, max: 10000, step: 1, precision: 2, prefix: '$', style: { width: 160 } };

  const sections = [
    {
      key: 'models',
      label: 'Models',
      forceRender: true,
      children: (
        <>
          <Alert
            type="info"
            showIcon
            className="ai-settings-alert"
            message="Each model must also be enabled on the DigitalOcean model access key. DigitalOcean doesn't return a cost, so the prices here are what spend and budgets are worked out from."
          />
          <Form.List name="models">
            {(fields, { add, remove }) => (
              <>
                {fields.map(field => (
                  <Space key={field.key} align="baseline" className="ai-settings-model-row">
                    <Form.Item
                      name={[field.name, 'id']}
                      rules={[{ required: true, message: 'Model id' }]}
                    >
                      <Input placeholder="DO model id" disabled={!canManage} style={{ width: 230 }} />
                    </Form.Item>
                    <Form.Item
                      name={[field.name, 'name']}
                      rules={[{ required: true, message: 'Name' }]}
                    >
                      <Input placeholder="Name" disabled={!canManage} style={{ width: 170 }} />
                    </Form.Item>
                    <Form.Item
                      name={[field.name, 'inputPricePerMillion']}
                      rules={[{ required: true, message: 'Price' }]}
                    >
                      <InputNumber
                        min={0}
                        max={1000}
                        step={0.01}
                        prefix="$"
                        placeholder="Input / 1M"
                        disabled={!canManage}
                        style={{ width: 130 }}
                      />
                    </Form.Item>
                    <Form.Item
                      name={[field.name, 'outputPricePerMillion']}
                      rules={[{ required: true, message: 'Price' }]}
                    >
                      <InputNumber
                        min={0}
                        max={1000}
                        step={0.01}
                        prefix="$"
                        placeholder="Output / 1M"
                        disabled={!canManage}
                        style={{ width: 130 }}
                      />
                    </Form.Item>
                    {canManage && fields.length > 1 ? (
                      <Button
                        type="text"
                        icon={<DeleteOutlined />}
                        title="Remove model"
                        onClick={() => {
                          remove(field.name);
                          setTouched(true);
                        }}
                      />
                    ) : null}
                  </Space>
                ))}
                <div className="ai-settings-hint">
                  Model id, name, then the price in US dollars per million input and output tokens.
                </div>
                {canManage ? (
                  <Button
                    icon={<PlusOutlined />}
                    onClick={() => {
                      add({ id: '', name: '', inputPricePerMillion: 0, outputPricePerMillion: 0 });
                      setTouched(true);
                    }}
                  >
                    Add model
                  </Button>
                ) : null}
              </>
            )}
          </Form.List>
          <div className="ai-settings-model-picks">
            <Form.Item name="assistantModel" label="Assistant model" rules={[{ required: true }]}>
              <Select options={modelOptions} disabled={!canManage} />
            </Form.Item>
            <Form.Item name="draftingModel" label="Drafting model" rules={[{ required: true }]}>
              <Select options={modelOptions} disabled={!canManage} />
            </Form.Item>
            <Form.Item name="sopRulesModel" label="SOP rules model" rules={[{ required: true }]}>
              <Select options={modelOptions} disabled={!canManage} />
            </Form.Item>
          </div>
        </>
      ),
    },
    {
      key: 'budgets',
      label: 'Budgets',
      forceRender: true,
      children: (
        <>
          <Form.Item
            name="monthlyBudgetUsd"
            label="Monthly budget, everyone"
            extra="AI requests are refused for the rest of the calendar month once this is spent."
            rules={[{ required: true }]}
          >
            <InputNumber {...money} disabled={!canManage} />
          </Form.Item>
          <Form.Item
            name="userMonthlyBudgetUsd"
            label="Monthly budget, per user"
            rules={[{ required: true }]}
          >
            <InputNumber {...money} disabled={!canManage} />
          </Form.Item>
          <Form.Item
            name="budgetWarningPercent"
            label="Warn at"
            extra="The assistant tells the user when a budget has passed this share."
            rules={[{ required: true }]}
          >
            <InputNumber min={1} max={100} precision={0} suffix="%" disabled={!canManage} style={{ width: 120 }} />
          </Form.Item>
        </>
      ),
    },
    {
      key: 'limits',
      label: 'Query limits',
      forceRender: true,
      children: (
        <>
          <Form.Item
            name="maxToolCallsPerTurn"
            label="Queries per question"
            extra="Most queries the assistant may run to answer one question."
            rules={[{ required: true }]}
          >
            <InputNumber min={1} max={20} precision={0} disabled={!canManage} style={{ width: 120 }} />
          </Form.Item>
          <Form.Item name="queryTimeoutMs" label="Time limit per query" rules={[{ required: true }]}>
            <InputNumber min={1000} max={30000} step={1000} precision={0} suffix="ms" disabled={!canManage} style={{ width: 160 }} />
          </Form.Item>
          <Form.Item name="queryRowLimit" label="Rows per query" rules={[{ required: true }]}>
            <InputNumber min={10} max={1000} precision={0} disabled={!canManage} style={{ width: 120 }} />
          </Form.Item>
          <Form.Item
            name="maxConcurrentQueries"
            label="Queries at once"
            extra="AI queries share the database with the ERP, so keep this low."
            rules={[{ required: true }]}
          >
            <InputNumber min={1} max={10} precision={0} disabled={!canManage} style={{ width: 120 }} />
          </Form.Item>
        </>
      ),
    },
    {
      key: 'usage',
      label: 'Usage',
      children: <AiUsageSummary />,
    },
  ];

  return (
    <div className="ai-settings">
      <Form
        form={form}
        layout="vertical"
        className="ai-settings-form"
        onFinish={handleFinish}
        onValuesChange={() => setTouched(true)}
      >
        <Collapse
          className="visitor-form-sections"
          defaultActiveKey={['models', 'budgets', 'limits', 'usage']}
          items={sections}
        />
        <FormButtonsSaveCancel
          fullWidth
          hideSave={!canManage}
          isFieldsTouched={touched && !saving}
          handleCancel={loadSettings}
        />
      </Form>
    </div>
  );
};

export default AiSettingsPage;
