import React, { useState } from 'react';
import { useLazyQuery, useMutation } from '@apollo/client/react';
import { Alert, Button, Form, Input, Modal, Radio, Space } from 'antd';
import { CameraOutlined, CreditCardOutlined, DeleteOutlined } from '@ant-design/icons';

import { IdCardReadStatus } from 'meteor/idreesia-common/constants';
import {
  VisitorCardTypes,
  type VisitorCardTypeValue,
} from 'meteor/idreesia-common/constants/security';
import { message } from '/imports/ui/antd-feedback';
import { InputCnicField } from '/imports/ui/modules/helpers/fields';
import CapturePhoto from '/imports/ui/modules/helpers/controls/picture/capture-photo';

import {
  RETURN_BAGGAGE_CARD,
  RETURN_PARKING_CARD,
  SECURITY_READ_ID_CARD,
} from '/imports/ui/modules/security/visitor-registeration/gql';

// Everything on the page that shows a visitor's cards.
const refetchQueries = [
  'pagedVisitorCardsByVisitorId',
  'issuedVisitorCardsByVisitorId',
  'visitorCardById',
];

// A CNIC number as the CNIC field takes it.
const CompleteCnic = /^\d{5}-\d{7}-\d$/;

const COLLECTED_BY_VISITOR = 'visitor';
const COLLECTED_BY_SOMEONE_ELSE = 'someone-else';

interface Props {
  cardType: VisitorCardTypeValue;
  cardId: string;
  visitorName?: string | null;
  onClose(): void;
}

interface FormValues {
  collectedBy: string;
  returnedToName?: string;
  returnedToCnicNumber?: string;
}

const formLayout = {
  labelCol: { span: 8 },
  wrapperCol: { span: 16 },
};

/**
 * Returns a baggage or parking card. When someone other than the visitor collects what was
 * stored, their name, CNIC and photo can be recorded - each optional.
 */
const ReturnCardModal = ({ cardType, cardId, visitorName, onClose }: Props) => {
  const [form] = Form.useForm<FormValues>();
  const collectedBy = Form.useWatch('collectedBy', form);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Base64 JPEG of whoever collected it, as CapturePhoto hands it back.
  const [image, setImage] = useState<string | null>(null);

  const isBaggage = cardType === VisitorCardTypes.BAGGAGE;
  const kind = isBaggage ? 'Baggage' : 'Parking';
  const [returnCard] = useMutation(isBaggage ? RETURN_BAGGAGE_CARD : RETURN_PARKING_CARD, {
    refetchQueries,
  });
  const bySomeoneElse = collectedBy === COLLECTED_BY_SOMEONE_ELSE;

  // Scanning their CNIC card fills in the name and CNIC, which stay editable.
  const [readIdCard, { loading: scanning }] = useLazyQuery(SECURITY_READ_ID_CARD, {
    fetchPolicy: 'no-cache',
  });
  const [scanMessage, setScanMessage] = useState<string | null>(null);

  const handleCardScanned = async (cardImage: string) => {
    setScanMessage(null);
    try {
      const { data } = await readIdCard({ variables: { imageData: cardImage } });
      const result = data?.securityReadIdCard;
      const name = result?.status === IdCardReadStatus.READ ? result.name : null;
      const cnicNumber =
        result?.identityNumber && CompleteCnic.test(result.identityNumber)
          ? result.identityNumber
          : null;
      if (!name && !cnicNumber) {
        setScanMessage('The card could not be read. Please try again, or enter the details.');
        return;
      }
      form.setFieldsValue({
        ...(name ? { returnedToName: name } : {}),
        ...(cnicNumber ? { returnedToCnicNumber: cnicNumber } : {}),
      });
      if (!name || !cnicNumber) {
        setScanMessage(
          `The ${name ? 'CNIC number' : 'name'} could not be read. Please enter it.`
        );
      }
    } catch (scanError) {
      setScanMessage((scanError as Error).message);
    }
  };

  const handleOk = async () => {
    let values: FormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await returnCard({
        variables: {
          _id: cardId,
          ...(values.collectedBy === COLLECTED_BY_SOMEONE_ELSE
            ? {
                returnedToName: values.returnedToName,
                // The mask leaves underscores in a partly typed CNIC.
                returnedToCnicNumber: values.returnedToCnicNumber?.replace(/_/g, '') || undefined,
                returnedToImageData: image,
              }
            : {}),
        },
      });
      message.success(`${kind} card returned`, 2);
      onClose();
    } catch (returnError) {
      setError((returnError as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      title={`Return ${kind} Card${visitorName ? ` - ${visitorName}` : ''}`}
      okText="Return"
      confirmLoading={saving}
      destroyOnHidden
      onOk={handleOk}
      onCancel={onClose}
    >
      <Form
        form={form}
        preserve={false}
        className="visitor-card-form"
        initialValues={{ collectedBy: COLLECTED_BY_VISITOR }}
        {...formLayout}
      >
        <Form.Item name="collectedBy" label="Collected By">
          <Radio.Group
            options={[
              { value: COLLECTED_BY_VISITOR, label: visitorName || 'The visitor' },
              { value: COLLECTED_BY_SOMEONE_ELSE, label: 'Someone else' },
            ]}
          />
        </Form.Item>
        {bySomeoneElse ? (
          <>
            <Form.Item label="CNIC Card">
              <CapturePhoto
                title="Take Photo of CNIC Card"
                onPictureCaptured={handleCardScanned}
                renderTrigger={open => (
                  <Button icon={<CreditCardOutlined />} loading={scanning} onClick={open}>
                    Scan CNIC Card
                  </Button>
                )}
              />
              {scanMessage ? (
                <Alert
                  className="visitor-card-form-scan-message"
                  type="warning"
                  showIcon
                  message={scanMessage}
                />
              ) : null}
            </Form.Item>
            <Form.Item name="returnedToName" label="Name">
              <Input autoFocus />
            </Form.Item>
            <InputCnicField
              fieldName="returnedToCnicNumber"
              fieldLabel="CNIC"
              fieldLayout={formLayout}
            />
            <Form.Item label="Photo">
              {image ? (
                <img
                  className="visitor-card-form-photo"
                  src={`data:image/jpeg;base64,${image}`}
                  alt="Collected by"
                />
              ) : null}
              <Space size={8}>
                <CapturePhoto
                  title="Take Photo of Person Collecting"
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
          </>
        ) : null}
        {error ? <Alert type="error" showIcon message={error} /> : null}
      </Form>
    </Modal>
  );
};

export default ReturnCardModal;
