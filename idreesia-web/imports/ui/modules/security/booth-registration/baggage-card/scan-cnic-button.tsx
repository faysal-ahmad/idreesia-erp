import React, { useState } from 'react';
import { useLazyQuery } from '@apollo/client/react';
import { Alert, Button } from 'antd';
import { CreditCardOutlined } from '@ant-design/icons';

import { IdCardReadStatus } from 'meteor/idreesia-common/constants';
import CapturePhoto from '/imports/ui/modules/helpers/controls/picture/capture-photo';
import { SECURITY_READ_ID_CARD } from '/imports/ui/modules/security/visitor-registeration/gql';

// The card's number as the search form's CNIC field wants it.
const CompleteCnic = /^\d{5}-\d{7}-\d$/;

const StatusMessages: Record<string, string> = {
  [IdCardReadStatus.NO_TEXT]: 'No text could be read from the picture. Please try again.',
  [IdCardReadStatus.INVALID_IMAGE]: 'The picture could not be opened. Please try again.',
  [IdCardReadStatus.ERROR]: 'The card could not be read. Please try again.',
};

interface Props {
  /** Called with the identity number read off the card. */
  onScanned(cnicNumber: string): void;
}

// Under the search form's CNIC field: a photo of the front of a visitor's CNIC, read on the
// server, fills in the field. Says why when no number could be read.
const ScanCnicButton = ({ onScanned }: Props) => {
  const [message, setMessage] = useState<string | null>(null);
  const [readIdCard, { loading }] = useLazyQuery(SECURITY_READ_ID_CARD, {
    fetchPolicy: 'no-cache',
  });

  const handleImage = async (imageData: string) => {
    setMessage(null);
    try {
      const { data } = await readIdCard({ variables: { imageData } });
      const result = data?.securityReadIdCard;
      if (result && result.status !== IdCardReadStatus.READ) {
        setMessage(StatusMessages[result.status ?? ''] ?? StatusMessages[IdCardReadStatus.ERROR]);
        return;
      }
      const cnicNumber = result?.identityNumber;
      if (!cnicNumber || !CompleteCnic.test(cnicNumber)) {
        setMessage('The CNIC number could not be read. Please try again, or type it in.');
        return;
      }
      onScanned(cnicNumber);
    } catch (error) {
      setMessage((error as Error).message);
    }
  };

  return (
    <div className="visitor-registration-scan-cnic">
      <CapturePhoto
        title="Take Photo of CNIC Card"
        onPictureCaptured={handleImage}
        renderTrigger={open => (
          <Button icon={<CreditCardOutlined />} loading={loading} onClick={open}>
            Scan CNIC Card
          </Button>
        )}
      />
      {message ? (
        <Alert
          className="visitor-registration-scan-cnic-message"
          type="warning"
          showIcon
          message={message}
        />
      ) : null}
    </div>
  );
};

export default ScanCnicButton;
