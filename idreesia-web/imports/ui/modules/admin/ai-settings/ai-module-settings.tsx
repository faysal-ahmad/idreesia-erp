import React from 'react';
import { Alert, Collapse, Form, InputNumber, Select } from 'antd';

export type AiModuleKey = 'employees' | 'karkuns' | 'correspondence' | 'security';

interface Props {
  /** Which module's settings: the form field the values are kept under. */
  module: AiModuleKey;
  /** The models listed on the Shared tab. */
  modelOptions: { value: string; label: string }[];
  canManage: boolean;
}

const tokens = { min: 1000, max: 64000, step: 1000, precision: 0, suffix: 'tokens', style: { width: 180 } };

/**
 * One module's own AI settings, on its tab of the AI Settings screen: which model each
 * feature uses, the query limits and the output limits. Correspondence and
 * Security only have the assistant, so they have no drafting or SOP rules settings.
 */
const AiModuleSettings = ({ module, modelOptions, canManage }: Props) => {
  const assistantOnly = module === 'correspondence' || module === 'security';
  const sections = [
    {
      key: 'models',
      label: 'Models',
      forceRender: true,
      children: (
        <div className="ai-settings-model-picks">
          <Form.Item name={[module, 'assistantModel']} label="Assistant model" rules={[{ required: true }]}>
            <Select options={modelOptions} disabled={!canManage} />
          </Form.Item>
          {assistantOnly ? null : (
            <>
              <Form.Item name={[module, 'draftingModel']} label="Drafting model" rules={[{ required: true }]}>
                <Select options={modelOptions} disabled={!canManage} />
              </Form.Item>
              <Form.Item name={[module, 'sopRulesModel']} label="SOP rules model" rules={[{ required: true }]}>
                <Select options={modelOptions} disabled={!canManage} />
              </Form.Item>
            </>
          )}
        </div>
      ),
    },
    {
      key: 'limits',
      label: 'Query limits',
      forceRender: true,
      children: (
        <>
          <Form.Item
            name={[module, 'maxToolCallsPerTurn']}
            label="Queries per question"
            extra="Most queries the assistant may run to answer one question."
            rules={[{ required: true }]}
          >
            <InputNumber min={1} max={20} precision={0} disabled={!canManage} style={{ width: 120 }} />
          </Form.Item>
          <Form.Item name={[module, 'queryTimeoutMs']} label="Time limit per query" rules={[{ required: true }]}>
            <InputNumber
              min={1000}
              max={30000}
              step={1000}
              precision={0}
              suffix="ms"
              disabled={!canManage}
              style={{ width: 160 }}
            />
          </Form.Item>
          <Form.Item name={[module, 'queryRowLimit']} label="Rows per query" rules={[{ required: true }]}>
            <InputNumber min={10} max={1000} precision={0} disabled={!canManage} style={{ width: 120 }} />
          </Form.Item>
          <Form.Item
            name={[module, 'maxConcurrentQueries']}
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
      key: 'outputLimits',
      label: 'Output limits',
      forceRender: true,
      children: (
        <>
          <Alert
            type="info"
            showIcon
            className="ai-settings-alert"
            message="The most tokens the model may write in one reply. Reasoning models spend part of this on hidden reasoning, and Urdu text takes many tokens. If a reply stops with a 'could not finish' or 'too long' error, raise the limit. Output tokens are billed, so a higher limit can cost more per request."
          />
          <Form.Item
            name={[module, 'assistantMaxTokens']}
            label="Assistant"
            extra="One answer from the AI assistant."
            rules={[{ required: true }]}
          >
            <InputNumber {...tokens} disabled={!canManage} />
          </Form.Item>
          {assistantOnly ? null : (
            <>
              <Form.Item
                name={[module, 'draftingMaxTokens']}
                label="Drafting"
                extra="One reply when drafting, reviewing or translating a document."
                rules={[{ required: true }]}
              >
                <InputNumber {...tokens} disabled={!canManage} />
              </Form.Item>
              <Form.Item
                name={[module, 'sopRulesMaxTokens']}
                label="SOP rules"
                extra="Extracting the rules of one SOP."
                rules={[{ required: true }]}
              >
                <InputNumber {...tokens} disabled={!canManage} />
              </Form.Item>
            </>
          )}
        </>
      ),
    },
  ];

  return (
    <Collapse
      className="visitor-form-sections"
      defaultActiveKey={['models', 'limits', 'outputLimits']}
      items={sections}
    />
  );
};

export default AiModuleSettings;
