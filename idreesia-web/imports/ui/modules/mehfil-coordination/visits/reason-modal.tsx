import React, { useEffect, useId, useState } from 'react';
import { Form, Input, Modal } from 'antd';

interface Props {
  open: boolean;
  title: string;
  label: string;
  okText: string;
  /** Saves the reason; true closes the modal. */
  onSubmit(reason: string): Promise<boolean>;
  onClose(): void;
}

/** Asks why something is cancelled or skipped. */
const ReasonModal = ({ open, title, label, okText, onSubmit, onClose }: Props) => {
  // A page can hold several of these, so each form's fields need their own ids.
  const formName = useId();
  const [form] = Form.useForm<{ reason: string }>();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) form.resetFields();
  }, [open, form]);

  const handleOk = async () => {
    let values: { reason: string };
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    setSaving(true);
    const done = await onSubmit(values.reason);
    setSaving(false);
    if (done) onClose();
  };

  return (
    <Modal
      title={title}
      open={open}
      okText={okText}
      cancelText="Back"
      confirmLoading={saving}
      onOk={handleOk}
      onCancel={onClose}
      forceRender
    >
      <Form name={formName} form={form} layout="vertical" style={{ width: '100%' }}>
        <Form.Item
          name="reason"
          label={label}
          rules={[{ required: true, whitespace: true, message: 'Please give the reason.' }]}
        >
          <Input.TextArea rows={3} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ReasonModal;
