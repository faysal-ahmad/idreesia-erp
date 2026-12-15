import React, { useState } from 'react';
import { useLazyQuery } from '@apollo/client/react';
import { Alert, Button } from 'antd';
import { CreditCardOutlined } from '@ant-design/icons';

import { IdCardReadStatus } from 'meteor/idreesia-common/constants';
import CapturePhoto from '/imports/ui/modules/helpers/controls/picture/capture-photo';
import { SECURITY_READ_ID_CARD } from '/imports/ui/modules/security/visitor-registeration/gql';

// The card's number as the form's CNIC field wants it.
const CompleteCnic = /^\d{5}-\d{7}-\d$/;

const StatusMessages: Record<string, string> = {
  [IdCardReadStatus.NO_TEXT]: 'No text could be read from the picture. Please try again.',
  [IdCardReadStatus.INVALID_IMAGE]: 'The picture could not be opened. Please try again.',
};
const UnreadableMessage = 'The card could not be read. Please try again, or enter the details.';

/** What was read off the card; a detail that couldn't be read is left out. */
export interface ScannedCnicDetails {
  name?: string;
  /** The father's name, or the husband's on a card that has that instead. */
  parentName?: string;
  cnicNumber?: string;
  /** YYYY-MM-DD */
  birthDate?: string;
}

const DetailLabels: [keyof ScannedCnicDetails, string][] = [
  ['name', 'name'],
  ['parentName', "father's or husband's name"],
  ['cnicNumber', 'CNIC number'],
  ['birthDate', 'date of birth'],
];

interface Props {
  onScanned(details: ScannedCnicDetails): void;
}

// In the header of a new registration: a photo of the front of the visitor's CNIC, read on the
// server, fills in the form. Says which details could not be read.
const ScanCnicDetailsButton = ({ onScanned }: Props) => {
  const [message, setMessage] = useState<string | null>(null);
  const [readIdCard, { loading }] = useLazyQuery(SECURITY_READ_ID_CARD, {
    fetchPolicy: 'no-cache',
  });

  const handleImage = async (imageData: string) => {
    setMessage(null);
    try {
      const { data, error } = await readIdCard({ variables: { imageData } });
      if (error) throw error;
      const result = data?.securityReadIdCard;
      if (result?.status !== IdCardReadStatus.READ) {
        setMessage(StatusMessages[result?.status ?? ''] ?? UnreadableMessage);
        return;
      }

      const { identityNumber } = result;
      const details: ScannedCnicDetails = {
        name: result.name || undefined,
        parentName: result.fatherName || result.husbandName || undefined,
        cnicNumber:
          identityNumber && CompleteCnic.test(identityNumber) ? identityNumber : undefined,
        birthDate: result.dateOfBirth || undefined,
      };
      const missing = DetailLabels.filter(([key]) => !details[key]).map(([, label]) => label);
      if (missing.length === DetailLabels.length) {
        setMessage(UnreadableMessage);
        return;
      }
      onScanned(details);
      if (missing.length > 0) {
        setMessage(`Could not read the ${missing.join(', ')}. Please try again, or type it in.`);
      }
    } catch (error) {
      setMessage((error as Error).message);
    }
  };

  return (
    <>
      <CapturePhoto
        title="Take Photo of CNIC Card"
        onPictureCaptured={handleImage}
        renderTrigger={open => (
          <Button icon={<CreditCardOutlined />} loading={loading} onClick={open}>
            Scan CNIC
          </Button>
        )}
      />
      {message ? (
        <Alert
          className="visitor-quick-edit-scan-message"
          type="warning"
          showIcon
          closable
          onClose={() => setMessage(null)}
          message={message}
        />
      ) : null}
    </>
  );
};

export default ScanCnicDetailsButton;
