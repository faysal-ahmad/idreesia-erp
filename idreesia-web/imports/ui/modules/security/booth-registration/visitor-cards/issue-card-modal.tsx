import React, { useContext, useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { Alert, Button, Form, Input, Modal, Radio, Space } from 'antd';
import { CameraOutlined, DeleteOutlined } from '@ant-design/icons';

import {
  RegisteredVehicleTypes,
  VehicleTypeNames,
  VehicleTypes,
  VisitorCardTypes,
  type VisitorCardTypeValue,
} from 'meteor/idreesia-common/constants/security';
import { message } from '/imports/ui/antd-feedback';
import CapturePhoto from '/imports/ui/modules/helpers/controls/picture/capture-photo';

import { ISSUE_BAGGAGE_CARD, ISSUE_PARKING_CARD } from '/imports/ui/modules/security/visitor-registeration/gql';
import {
  IssuingBoothContext,
  toPrintedCardVisitor,
  type PrintedCardData,
  type PrintedCardVisitor,
} from '/imports/ui/modules/security/visitor-cards';

interface Props {
  cardType: VisitorCardTypeValue;
  visitorId: string;
  visitorName?: string | null;
  onClose(): void;
  /** The card was issued; called with what it takes to print it. */
  onIssued(card: PrintedCardData, visitor: PrintedCardVisitor): void;
}

interface FormValues {
  baggageDetails?: string;
  bagLocation?: string;
  vehicleType?: string;
  registrationNumber?: string;
}

const formLayout = {
  labelCol: { span: 8 },
  wrapperCol: { span: 16 },
};

/** Issues a baggage or parking card to the visitor; the caller then shows it for printing. */
const IssueCardModal = ({ cardType, visitorId, visitorName, onClose, onIssued }: Props) => {
  const boothId = useContext(IssuingBoothContext);
  const [form] = Form.useForm<FormValues>();
  const vehicleType = Form.useWatch('vehicleType', form);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Optional photo of the baggage or the vehicle: base64 JPEG, as CapturePhoto hands it back.
  const [image, setImage] = useState<string | null>(null);
  const refetchQueries = [
    'issuedVisitorCardsByVisitorId',
    'pagedVisitorCardsByVisitorId',
    'recentVisitorCardsByBoothId',
  ];
  const [issueBaggageCard] = useMutation(ISSUE_BAGGAGE_CARD, { refetchQueries });
  const [issueParkingCard] = useMutation(ISSUE_PARKING_CARD, { refetchQueries });

  const isBaggage = cardType === VisitorCardTypes.BAGGAGE;
  const title = `${isBaggage ? 'Issue Baggage Card' : 'Issue Parking Card'}${
    visitorName ? ` - ${visitorName}` : ''
  }`;

  const handleOk = async () => {
    // Cards are only issued on a booth's page.
    if (!boothId) return;
    let values: FormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const card = isBaggage
        ? (
            await issueBaggageCard({
              variables: {
                visitorId,
                boothId,
                baggageDetails: values.baggageDetails,
                bagLocation: values.bagLocation as string,
                imageData: image,
              },
            })
          ).data?.issueBaggageCard
        : (
            await issueParkingCard({
              variables: {
                visitorId,
                boothId,
                vehicleType: values.vehicleType as string,
                registrationNumber: RegisteredVehicleTypes.includes(values.vehicleType ?? '')
                  ? values.registrationNumber
                  : undefined,
                imageData: image,
              },
            })
          ).data?.issueParkingCard;
      message.success(`${isBaggage ? 'Baggage' : 'Parking'} card issued.`, 3);
      if (card) {
        onIssued(card, toPrintedCardVisitor(card.refVisitor));
      } else {
        onClose();
      }
    } catch (issueError) {
      setError((issueError as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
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
        className="visitor-card-form"
        initialValues={isBaggage ? {} : { vehicleType: VehicleTypes.CAR }}
        {...formLayout}
      >
        {isBaggage ? (
          <>
            <Form.Item name="baggageDetails" label="Baggage Details">
              <Input.TextArea autoFocus rows={3} placeholder="e.g. 1 black suitcase, 1 blue bag" />
            </Form.Item>
            {/* Where the bags were put away, so they can be found when the card comes back. */}
            <Form.Item
              name="bagLocation"
              label="Bag Location"
              rules={[{ required: true, whitespace: true, message: 'Please enter where the bags are kept.' }]}
            >
              <Input placeholder="e.g. Rack 3, Shelf B" onPressEnter={handleOk} />
            </Form.Item>
          </>
        ) : (
          <>
            <Form.Item name="vehicleType" label="Vehicle Type" rules={[{ required: true }]}>
              <Radio.Group
                options={Object.values(VehicleTypes).reverse().map(value => ({
                  value,
                  label: VehicleTypeNames[value],
                }))}
              />
            </Form.Item>
            {RegisteredVehicleTypes.includes(vehicleType ?? '') ? (
              <Form.Item name="registrationNumber" label="Registration No.">
                <Input onPressEnter={handleOk} />
              </Form.Item>
            ) : null}
          </>
        )}
        <Form.Item label={isBaggage ? 'Baggage Photo' : 'Vehicle Photo'}>
          {image ? (
            <img
              className="visitor-card-form-photo"
              src={`data:image/jpeg;base64,${image}`}
              alt={isBaggage ? 'Baggage' : 'Vehicle'}
            />
          ) : null}
          <Space size={8}>
            <CapturePhoto
              title={isBaggage ? 'Take Photo of Baggage' : 'Take Photo of Vehicle'}
              onPictureCaptured={setImage}
              renderTrigger={open => (
                <Button icon={<CameraOutlined />} onClick={open}>
                  {image ? 'Retake' : 'Take Photo'}
                </Button>
              )}
            />
            {image ? (
              <Button icon={<DeleteOutlined />} onClick={() => setImage(null)}>
                Remove
              </Button>
            ) : null}
          </Space>
        </Form.Item>
        {error ? <Alert type="error" showIcon message={error} /> : null}
      </Form>
    </Modal>
  );
};

export default IssueCardModal;
