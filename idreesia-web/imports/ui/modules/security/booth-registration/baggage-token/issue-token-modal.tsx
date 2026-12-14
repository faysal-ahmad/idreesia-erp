import React, { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { Form, Input, Modal, Radio } from 'antd';

import {
  RegisteredVehicleTypes,
  VehicleTypeNames,
  VehicleTypes,
  VisitorTokenTypes,
  type VisitorTokenTypeValue,
} from 'meteor/idreesia-common/constants/security';
import { message } from '/imports/ui/antd-feedback';

import { ISSUE_BAG_TOKEN, ISSUE_PARKING_TOKEN } from '/imports/ui/modules/security/visitor-registeration/gql';

interface Props {
  open: boolean;
  tokenType: VisitorTokenTypeValue;
  visitorId: string;
  visitorName?: string | null;
  onClose(): void;
}

interface FormValues {
  tokenNumber: string;
  baggageDetails?: string;
  vehicleType?: string;
  registrationNumber?: string;
}

const formLayout = {
  labelCol: { span: 8 },
  wrapperCol: { span: 16 },
};

/**
 * Issues a bag or parking token to the visitor. A token number that is
 * already out comes back as an error on the number itself, and the dialog
 * stays open so it can be corrected.
 */
const IssueTokenModal = ({ open, tokenType, visitorId, visitorName, onClose }: Props) => {
  const [form] = Form.useForm<FormValues>();
  const vehicleType = Form.useWatch('vehicleType', form);
  const [saving, setSaving] = useState(false);
  const refetchQueries = ['issuedVisitorTokensByVisitorId', 'visitorTokensByVisitorId'];
  const [issueBagToken] = useMutation(ISSUE_BAG_TOKEN, { refetchQueries });
  const [issueParkingToken] = useMutation(ISSUE_PARKING_TOKEN, { refetchQueries });

  const isBag = tokenType === VisitorTokenTypes.BAG;
  const title = `${isBag ? 'Issue Bag Token' : 'Issue Parking Token'}${
    visitorName ? ` - ${visitorName}` : ''
  }`;

  const handleOk = async () => {
    let values: FormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }

    setSaving(true);
    try {
      if (isBag) {
        await issueBagToken({
          variables: {
            visitorId,
            tokenNumber: values.tokenNumber,
            baggageDetails: values.baggageDetails,
          },
        });
      } else {
        await issueParkingToken({
          variables: {
            visitorId,
            tokenNumber: values.tokenNumber,
            vehicleType: values.vehicleType as string,
            registrationNumber: RegisteredVehicleTypes.includes(values.vehicleType ?? '')
              ? values.registrationNumber
              : undefined,
          },
        });
      }
      message.success(`${isBag ? 'Bag' : 'Parking'} token ${values.tokenNumber.trim().toUpperCase()} issued.`, 3);
      onClose();
    } catch (error) {
      // Shown on the number field: a clash is by far the likeliest failure, and the fix is there.
      form.setFields([{ name: 'tokenNumber', errors: [(error as Error).message] }]);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      title={title}
      okText="Issue"
      confirmLoading={saving}
      destroyOnHidden
      onOk={handleOk}
      onCancel={onClose}
    >
      <Form
        form={form}
        preserve={false}
        className="visitor-token-form"
        initialValues={isBag ? {} : { vehicleType: VehicleTypes.CAR }}
        {...formLayout}
      >
        <Form.Item
          name="tokenNumber"
          label="Token Number"
          rules={[{ required: true, whitespace: true, message: 'Please enter the token number.' }]}
        >
          <Input autoFocus onPressEnter={handleOk} />
        </Form.Item>
        {isBag ? (
          <Form.Item name="baggageDetails" label="Baggage Details">
            <Input.TextArea rows={3} placeholder="e.g. 1 black suitcase, 1 blue bag" />
          </Form.Item>
        ) : (
          <>
            <Form.Item name="vehicleType" label="Vehicle" rules={[{ required: true }]}>
              <Radio.Group
                options={Object.values(VehicleTypes).map(value => ({
                  value,
                  label: VehicleTypeNames[value],
                }))}
              />
            </Form.Item>
            {RegisteredVehicleTypes.includes(vehicleType ?? '') ? (
              <Form.Item name="registrationNumber" label="Registration No.">
                <Input />
              </Form.Item>
            ) : null}
          </>
        )}
      </Form>
    </Modal>
  );
};

export default IssueTokenModal;
