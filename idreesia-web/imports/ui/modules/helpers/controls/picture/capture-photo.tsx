import React, { useRef, useState, type ReactNode } from 'react';
import { CameraOutlined } from '@ant-design/icons';
import { Button, Modal } from 'antd';

import Camera from './camera';

const CameraWidth = 640;
const CameraHeight = 480;
const JpegDataUrlPrefix = /^data:image\/jpeg;base64,/;

interface Props {
  /** The dialog title, e.g. "Take Photo of Vehicle". */
  title?: string;
  /** Called with the captured photo as base64 JPEG data (no data: URL prefix). */
  onPictureCaptured(imageData: string): void;
  /** Renders the control that opens the dialog; receives the function that opens it. */
  renderTrigger(open: () => void): ReactNode;
}

/**
 * A plain camera dialog for photos of things - an ID card, a vehicle, baggage:
 * a live preview with Capture and Cancel, and no zoom or review step.
 * Photos of people use TakePicture, which has both.
 */
const CapturePhoto = ({ title = 'Take Photo', onPictureCaptured, renderTrigger }: Props) => {
  const [open, setOpen] = useState(false);
  const cameraRef = useRef<Camera | null>(null);

  const handleCapture = () => {
    const camera = cameraRef.current;
    // Nothing to capture until the camera has started streaming.
    if (!camera?.video?.videoWidth) return;
    const imageData = camera.capture().replace(JpegDataUrlPrefix, '');
    setOpen(false);
    onPictureCaptured(imageData);
  };

  return (
    <>
      {renderTrigger(() => setOpen(true))}
      <Modal
        open={open}
        title={title}
        width={CameraWidth + 48}
        destroyOnHidden
        onCancel={() => setOpen(false)}
        footer={[
          <Button key="cancel" onClick={() => setOpen(false)}>
            Cancel
          </Button>,
          <Button key="capture" type="primary" icon={<CameraOutlined />} onClick={handleCapture}>
            Capture
          </Button>,
        ]}
      >
        <Camera ref={cameraRef} width={CameraWidth} height={CameraHeight} />
      </Modal>
    </>
  );
};

export default CapturePhoto;
