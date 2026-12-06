import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { SettingOutlined } from '@ant-design/icons';
import { Button, Form, InputNumber, Modal } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { HR_QMS_SETTINGS, UPDATE_HR_QMS_SETTINGS } from './gql';

interface FormValues {
  expiryWarningDays: number;
  trainingEffectivenessDays: number;
}

/** Toolbar button opening the quality settings (expiry warning, effectiveness check). */
const QmsSettingsButton = () => {
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm<FormValues>();
  const { data } = useQuery(HR_QMS_SETTINGS);
  const [updateSettings, { loading }] = useMutation(UPDATE_HR_QMS_SETTINGS, {
    refetchQueries: ['hrQmsSettings'],
  });

  const handleOpen = () => {
    form.setFieldsValue({
      expiryWarningDays: data?.hrQmsSettings?.expiryWarningDays ?? 30,
      trainingEffectivenessDays: data?.hrQmsSettings?.trainingEffectivenessDays ?? 90,
    });
    setOpen(true);
  };

  const handleSave = async () => {
    let values: FormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    try {
      await updateSettings({ variables: values });
      message.success('Settings saved', 2);
      setOpen(false);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  return (
    <>
      <Button icon={<SettingOutlined />} onClick={handleOpen} title="Quality Settings" />
      <Modal
        title="Quality Settings"
        open={open}
        okText="Save"
        confirmLoading={loading}
        onOk={handleSave}
        onCancel={() => setOpen(false)}
        forceRender
      >
        <Form form={form} layout="vertical" style={{ width: '100%' }}>
          <Form.Item
            name="expiryWarningDays"
            label="Expiry warning (days)"
            extra="A competence expiring within this many days shows as Expiring."
            rules={[{ required: true, message: 'Please enter the days.' }]}
          >
            <InputNumber min={1} max={365} precision={0} style={{ width: 160 }} />
          </Form.Item>
          <Form.Item
            name="trainingEffectivenessDays"
            label="Training effectiveness check (days)"
            extra="How long after a session is completed its effectiveness is due to be checked."
            rules={[{ required: true, message: 'Please enter the days.' }]}
          >
            <InputNumber min={1} max={730} precision={0} style={{ width: 160 }} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default QmsSettingsButton;
