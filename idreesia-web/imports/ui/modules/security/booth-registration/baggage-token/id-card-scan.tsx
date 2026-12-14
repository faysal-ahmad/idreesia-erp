import React, { useState } from 'react';
import { useLazyQuery } from '@apollo/client/react';
import { Alert, Button, Collapse, Form, Input, Space, Spin } from 'antd';
import { CreditCardOutlined, SearchOutlined } from '@ant-design/icons';

import { IdCardReadStatus } from 'meteor/idreesia-common/constants';
import TakePicture from '/imports/ui/modules/helpers/controls/picture/take-picture';
import { SECURITY_READ_ID_CARD } from '/imports/ui/modules/security/visitor-registeration/gql';

// The card's number as the search form's CNIC field wants it.
const CompleteCnic = /^\d{5}-\d{7}-\d$/;

const StatusMessages: Record<string, string> = {
  [IdCardReadStatus.NO_TEXT]: 'No text could be read from the picture. Please try again.',
  [IdCardReadStatus.INVALID_IMAGE]: 'The picture could not be opened. Please try again.',
  [IdCardReadStatus.ERROR]: 'The card could not be read. Please try again.',
};

const fieldLayout = {
  labelCol: { span: 7 },
  wrapperCol: { span: 17 },
};

interface Props {
  /** Searches for the visitor by the identity number read off the card. */
  onSearch(cnicNumber: string): void;
}

// The Scan CNIC Card section: a photo of the front of a visitor's CNIC, read on the server, with
// the number and names read shown for the operator to check before searching by them.
const IdCardScan = ({ onSearch }: Props) => {
  const [imageData, setImageData] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [readIdCard, { data, loading }] = useLazyQuery(SECURITY_READ_ID_CARD, {
    fetchPolicy: 'no-cache',
  });
  const result = imageData ? data?.securityReadIdCard : null;

  const handleImage = (nextImageData: string) => {
    setImageData(nextImageData);
    setError(null);
    readIdCard({ variables: { imageData: nextImageData } }).catch((e: Error) =>
      setError(e.message)
    );
  };

  const handleClear = () => {
    setImageData(null);
    setError(null);
  };

  const cnicNumber =
    result?.identityNumber && CompleteCnic.test(result.identityNumber)
      ? result.identityNumber
      : null;
  const statusMessage =
    result && result.status !== IdCardReadStatus.READ ? StatusMessages[result.status ?? ''] : null;
  const isRead = result?.status === IdCardReadStatus.READ;
  // A married woman's card can carry her husband's name in place of her father's.
  const showsHusband = !result?.fatherName && Boolean(result?.husbandName);

  const cardImage = (open: () => void) => (
    <button
      type="button"
      className="id-card-scan-image"
      onClick={open}
      aria-label="Take a picture of the ID card"
    >
      {imageData ? (
        <img src={`data:image/jpeg;base64,${imageData}`} alt="ID card" />
      ) : (
        <span className="id-card-scan-image-empty">
          <CreditCardOutlined />
          <span>Click to take a picture of the card</span>
        </span>
      )}
    </button>
  );

  return (
    <Collapse
      className="visitor-form-sections id-card-scan"
      defaultActiveKey={['scan']}
      items={[
        {
          key: 'scan',
          label: 'Scan CNIC Card',
          forceRender: true,
          children: (
            <>
              <TakePicture onPictureCaptured={handleImage} renderTrigger={cardImage} />

              <Form layout="horizontal" className="id-card-scan-form" component="div">
                <Form.Item label="CNIC" {...fieldLayout}>
                  <Input readOnly value={result?.identityNumber ?? ''} />
                </Form.Item>
                <Form.Item label="Name" {...fieldLayout}>
                  <Input readOnly value={result?.name ?? ''} />
                </Form.Item>
                <Form.Item label={showsHusband ? "Husband's Name" : "Father's Name"} {...fieldLayout}>
                  <Input
                    readOnly
                    value={(showsHusband ? result?.husbandName : result?.fatherName) ?? ''}
                  />
                </Form.Item>
              </Form>

              <div className="id-card-scan-actions">
                <Space size={8} className="id-card-scan-buttons">
                  <Button onClick={handleClear} disabled={!imageData}>
                    Clear
                  </Button>
                  <Button
                    type="primary"
                    icon={<SearchOutlined />}
                    disabled={!cnicNumber}
                    onClick={() => cnicNumber && onSearch(cnicNumber)}
                  >
                    Search
                  </Button>
                </Space>
              </div>

              {loading ? (
                <div className="id-card-scan-status">
                  <Spin /> <span>Reading the card...</span>
                </div>
              ) : null}
              {!loading && (error || statusMessage) ? (
                <Alert type="error" showIcon message={error ?? statusMessage} />
              ) : null}
              {!loading && !error && isRead && !cnicNumber ? (
                <Alert
                  type="warning"
                  showIcon
                  message="The identity number could not be read."
                  description="Please take the picture again, or type the CNIC in the search form."
                />
              ) : null}
            </>
          ),
        },
      ]}
    />
  );
};

export default IdCardScan;
