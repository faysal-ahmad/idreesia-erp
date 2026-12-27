import React, { useState, type ReactNode } from 'react';
import { Alert, Button, Checkbox, DatePicker, Form, Popconfirm, Space, Tag } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { message } from '/imports/ui/antd-feedback';

/** Longest range one transactional run may cover (the server checks it too). */
const MAX_RANGE_DAYS = 92;

export interface SampleDataOption {
  value: string;
  label: string;
  hint?: string;
}

export interface SampleDataRunResult {
  summary: Array<{ label: string; count: number }>;
  messages: string[];
}

export interface SampleDataSectionValues {
  include: string[];
  range?: [Dayjs, Dayjs];
  [field: string]: unknown;
}

interface Props {
  /** What this section makes, and what has to exist before it runs. */
  description: ReactNode;
  options: SampleDataOption[];
  /** Ask for a date range (transactional data). */
  withRange?: boolean;
  /** More fields, above the options (counts, names, a store). */
  extraFields?: ReactNode;
  initialValues?: Record<string, unknown>;
  allowed: boolean;
  confirmTitle: string;
  run: (values: SampleDataSectionValues, range: { fromDate: string; toDate: string } | null) => Promise<SampleDataRunResult | null | undefined>;
}

const defaultRange = (): [Dayjs, Dayjs] => [dayjs().subtract(29, 'day'), dayjs()];

/**
 * One kind of sample data for a module: its options, a Generate button behind
 * a confirmation, and what the last run made.
 */
const SampleDataSection = ({
  description,
  options,
  withRange,
  extraFields,
  initialValues,
  allowed,
  confirmTitle,
  run,
}: Props) => {
  const [form] = Form.useForm<SampleDataSectionValues>();
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<SampleDataRunResult | null>(null);

  const handleGenerate = async () => {
    let values: SampleDataSectionValues;
    try {
      const validated = await form.validateFields();
      values = { ...validated, include: validated.include ?? [] };
    } catch {
      return;
    }
    const range = withRange && values.range
      ? { fromDate: values.range[0].format('YYYY-MM-DD'), toDate: values.range[1].format('YYYY-MM-DD') }
      : null;
    setRunning(true);
    setResult(null);
    try {
      const outcome = await run(values, range);
      if (outcome) {
        setResult(outcome);
        message.success('Sample data added.');
      }
    } catch (error) {
      message.error((error as Error).message);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="sample-data-section">
      <div className="sample-data-description">{description}</div>
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          include: options.map(option => option.value),
          ...(withRange ? { range: defaultRange() } : {}),
          ...initialValues,
        }}
        disabled={!allowed || running}
      >
        {withRange && (
          <Form.Item
            name="range"
            label="Dates"
            extra="Ends today or earlier, at most 3 months. Generate a longer history in several runs."
            rules={[
              { required: true, message: 'Choose the dates.' },
              {
                validator: (_rule, value?: [Dayjs, Dayjs]) =>
                  !value || value[1].diff(value[0], 'day') + 1 <= MAX_RANGE_DAYS
                    ? Promise.resolve()
                    : Promise.reject(new Error('Choose at most 3 months.')),
              },
            ]}
          >
            <DatePicker.RangePicker
              format="DD MMM YYYY"
              allowClear={false}
              disabledDate={date => date.isAfter(dayjs(), 'day')}
            />
          </Form.Item>
        )}
        {extraFields}
        {options.length > 0 && (
          <Form.Item
            name="include"
            label="Generate"
            rules={[{ required: true, type: 'array', min: 1, message: 'Choose at least one.' }]}
          >
            <Checkbox.Group className="sample-data-options">
              {options.map(option => (
                <Checkbox key={option.value} value={option.value}>
                  <span className="sample-data-option-label">{option.label}</span>
                  {option.hint && <span className="sample-data-option-hint">{option.hint}</span>}
                </Checkbox>
              ))}
            </Checkbox.Group>
          </Form.Item>
        )}
        <Space>
          <Popconfirm
            title={confirmTitle}
            description="This adds records to the database and cannot be undone."
            okText="Generate"
            onConfirm={handleGenerate}
            disabled={!allowed || running}
          >
            <Button type="primary" loading={running} disabled={!allowed}>
              Generate
            </Button>
          </Popconfirm>
          {running && <span className="sample-data-running">Generating, this can take a minute…</span>}
        </Space>
      </Form>
      {result && (
        <div className="sample-data-result">
          {result.summary.length > 0 && (
            <div className="sample-data-counts">
              {result.summary.map(({ label, count }) => (
                <Tag key={label} color={count > 0 ? 'blue' : 'default'}>
                  {label}: {count}
                </Tag>
              ))}
            </div>
          )}
          {result.messages.map(text => (
            <Alert key={text} type="info" showIcon message={text} className="sample-data-message" />
          ))}
        </div>
      )}
    </div>
  );
};

export default SampleDataSection;
