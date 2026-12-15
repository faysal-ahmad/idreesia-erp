import React, { Component, Fragment, type ReactNode } from 'react';
import dayjs from 'dayjs';
import { CameraOutlined, InstagramOutlined } from '@ant-design/icons';

import type { AttachmentCategoryValue } from 'meteor/idreesia-common/constants';
import { getLoginHeaders, getUploadUrl } from 'meteor/idreesia-common/utilities';
import { Button, Modal } from 'antd';
import { message } from '/imports/ui/antd-feedback';
import TakePictureForm from './take-picture-form';

interface Props {
  disabled?: boolean;
  buttonText?: string;
  /** What the picture belongs to, when it is uploaded as an attachment. */
  category?: AttachmentCategoryValue;
  /** Called with the uploaded Attachments id (needs `category`). */
  onPictureTaken?(attachmentId: string): void;
  /**
   * Called with the captured photo as base64 JPEG data instead of uploading
   * it to Attachments - the caller sends it on (e.g. people photos, which are
   * stored in object storage).
   */
  onPictureCaptured?(imageData: string): void;
  /**
   * Replaces the default button, for callers that open the dialog from their
   * own control (e.g. a photo placeholder). Receives the function that opens
   * the dialog.
   */
  renderTrigger?(open: () => void): ReactNode;
}

interface State {
  showForm: boolean;
}

interface UploadPayload {
  name: string;
  mimeType: string;
  data: string;
}

export default class TakePicture extends Component<Props, State> {
  state = {
    showForm: false,
  };

  pictureForm: TakePictureForm | null = null;

  updatePicture = () => {
    this.setState({ showForm: true });
  };

  handlePictureFormCancelled = () => {
    this.setState({ showForm: false });
  };

  uploadAttachment = ({ name, mimeType, data }: UploadPayload) =>
    fetch(getUploadUrl(), {
      method: 'POST',
      headers: {
        ...getLoginHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name,
        mimeType,
        data,
        category: this.props.category,
      }),
    }).then((response: Response) => response.json());

  // Captures the photo and hands it over (or uploads it) straight away; there is no review step.
  handleCapture = () => {
    const { onPictureTaken, onPictureCaptured } = this.props;
    let data = this.pictureForm?.capture();
    // Nothing to capture until the camera has started streaming.
    if (!data) return;
    this.setState({ showForm: false });

    const timestamp = dayjs();

    if (data.startsWith('data:image/jpeg;base64,')) {
      data = data.slice(23);
    }

    if (onPictureCaptured) {
      onPictureCaptured(data);
      return;
    }

    this.uploadAttachment({
      name: `Image_${timestamp.format('DD-MM-YY_HH:mm')}.jpeg`,
      mimeType: 'image/jpeg',
      data,
    })
      .then(({ attachmentId }) => {
        onPictureTaken?.(attachmentId);
      })
      .catch((error: Error) => {
        message.error(error.message, 5);
      });
  };

  render() {
    const { disabled = false, buttonText = 'Take Picture', renderTrigger } = this.props;
    const { showForm } = this.state;

    return (
      <Fragment>
        {renderTrigger ? (
          renderTrigger(this.updatePicture)
        ) : (
          <Button type="default" disabled={disabled} onClick={this.updatePicture}>
            <InstagramOutlined />
            {buttonText}
          </Button>
        )}

        <Modal
          open={showForm}
          title={buttonText}
          width={750}
          okText="Capture Photo"
          okButtonProps={{ icon: <CameraOutlined /> }}
          destroyOnHidden
          onOk={this.handleCapture}
          onCancel={this.handlePictureFormCancelled}
        >
          <TakePictureForm
            ref={(form) => {
              this.pictureForm = form;
            }}
          />
        </Modal>
      </Fragment>
    );
  }
}
