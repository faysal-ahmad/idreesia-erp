import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { SettingOutlined } from '@ant-design/icons';
import { Button, Form, InputNumber, Modal } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { SECURITY_QMS_SETTINGS, UPDATE_SECURITY_QMS_SETTINGS } from './gql';

interface FormValues {
  restrictionExpiryWarningDays: number;
  drillIntervalDays: number;
}

/** Toolbar button opening the Incidents & Quality settings (the dashboard's warnings). */
const SecurityQmsSettingsButton = () => {
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm<FormValues>();
  const { data } = useQuery(SECURITY_QMS_SETTINGS);
  const [updateSettings, { loading }] = useMutation(UPDATE_SECURITY_QMS_SETTINGS, {
    refetchQueries: ['securityQmsSettings', 'securityQmsDashboard'],
  });

  const handleOpen = () => {
    form.setFieldsValue({
      restrictionExpiryWarningDays: data?.securityQmsSettings?.restrictionExpiryWarningDays ?? 14,
      drillIntervalDays: data?.securityQmsSettings?.drillIntervalDays ?? 90,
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
      <Button icon={<SettingOutlined />} onClick={handleOpen} title="Dashboard Settings" />
      <Modal
        title="Dashboard Settings"
        open={open}
        okText="Save"
        confirmLoading={loading}
        onOk={handleSave}
        onCancel={() => setOpen(false)}
        forceRender
      >
        <Form form={form} layout="vertical" style={{ width: '100%' }}>
          <Form.Item
            name="restrictionExpiryWarningDays"
            label="Ban / watch list ending (days)"
            extra="An entry ending within this many days needs attention."
            rules={[{ required: true, message: 'Please enter the days.' }]}
          >
            <InputNumber min={1} max={365} precision={0} style={{ width: 160 }} />
          </Form.Item>
          <Form.Item
            name="drillIntervalDays"
            label="Drill interval (days)"
            extra="No drill held for longer than this needs attention."
            rules={[{ required: true, message: 'Please enter the days.' }]}
          >
            <InputNumber min={1} max={730} precision={0} style={{ width: 160 }} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default SecurityQmsSettingsButton;
