import React, { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { Alert, Button, Form, Input, Modal, Space } from 'antd';
import { CameraOutlined, DeleteOutlined } from '@ant-design/icons';

import {
  VisitorCardTypes,
  type VisitorCardTypeValue,
} from 'meteor/idreesia-common/constants/security';
import { message } from '/imports/ui/antd-feedback';
import CapturePhoto from '/imports/ui/modules/helpers/controls/picture/capture-photo';

import {
  UPDATE_BAGGAGE_CARD,
  UPDATE_PARKING_CARD,
} from '/imports/ui/modules/security/visitor-registeration/gql';

/** The parts of a card this dialog may fill in. */
export interface EditableCard {
  _id?: string | null;
  cardNumber?: string | null;
  bagLocation?: string | null;
  imageUrl?: string | null;
}

/**
 * Whether an outstanding card still lacks something it can be given after issue: a photo, or a
 * baggage card's location.
 */
export const canCompleteCard = (cardType: VisitorCardTypeValue, card: EditableCard) =>
  !card.imageUrl || (cardType === VisitorCardTypes.BAGGAGE && !card.bagLocation);

interface Props {
  cardType: VisitorCardTypeValue;
  card: EditableCard;
  onClose(): void;
}

const formLayout = {
  labelCol: { span: 8 },
  wrapperCol: { span: 16 },
};

// Everything on the page that shows a visitor's cards.
const refetchQueries = [
  'pagedVisitorCardsByVisitorId',
  'issuedVisitorCardsByVisitorId',
  'recentVisitorCardsByBoothId',
  'visitorCardById',
];

/**
 * Adds what was left out when an outstanding card was issued: the photo of the baggage or the
 * vehicle, and a baggage card's location. Only what is still missing is offered; nothing already
 * set can be changed.
 */
const EditCardModal = ({ cardType, card, onClose }: Props) => {
  const isBaggage = cardType === VisitorCardTypes.BAGGAGE;
  const needsLocation = isBaggage && !card.bagLocation;
  const needsImage = !card.imageUrl;
  const [bagLocation, setBagLocation] = useState('');
  // Base64 JPEG, as CapturePhoto hands it back.
  const [image, setImage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updateBaggageCard] = useMutation(UPDATE_BAGGAGE_CARD, { refetchQueries });
  const [updateParkingCard] = useMutation(UPDATE_PARKING_CARD, { refetchQueries });

  const trimmedLocation = needsLocation ? bagLocation.trim() : '';
  const hasChanges = Boolean(trimmedLocation || image);
  const kind = isBaggage ? 'Baggage' : 'Parking';

  const handleOk = async () => {
    if (!hasChanges || saving) return;
    setSaving(true);
    setError(null);
    try {
      if (isBaggage) {
        await updateBaggageCard({
          variables: {
            _id: card._id ?? '',
            bagLocation: trimmedLocation || null,
            imageData: image,
          },
        });
      } else {
        await updateParkingCard({ variables: { _id: card._id ?? '', imageData: image ?? '' } });
      }
      message.success(`${kind} card updated.`, 3);
      onClose();
    } catch (updateError) {
      setError((updateError as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      title={`Edit ${kind} Card${card.cardNumber ? ` - ${card.cardNumber}` : ''}`}
      okText="Save"
      okButtonProps={{ disabled: !hasChanges }}
      confirmLoading={saving}
      destroyOnHidden
      onOk={handleOk}
      onCancel={onClose}
    >
      <Form className="visitor-card-form" {...formLayout}>
        {needsLocation ? (
          <Form.Item label="Bag Location">
            <Input
              autoFocus
              placeholder="e.g. Rack 3, Shelf B"
              value={bagLocation}
              onChange={event => setBagLocation(event.target.value)}
              onPressEnter={handleOk}
            />
          </Form.Item>
        ) : null}
        {needsImage ? (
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
        ) : null}
        {error ? <Alert type="error" showIcon message={error} /> : null}
      </Form>
    </Modal>
  );
};

export default EditCardModal;
