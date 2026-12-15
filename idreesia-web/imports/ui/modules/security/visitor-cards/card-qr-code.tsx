import React, { type CSSProperties } from 'react';
import { QRCode } from 'antd';

// The white margin a QR code needs around it, in modules.
const QuietZone = 4;
// An _id takes 25 modules a side at level Q, so with the margin each module is a whole 4px
// (about 1mm printed): large enough to read from a webcam photo of the card.
const Size = (25 + 2 * QuietZone) * 4;

const RowStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
};

const QrStyle: CSSProperties = {
  border: 0,
  flexShrink: 0,
};

const CardNumberStyle: CSSProperties = {
  fontSize: '20px',
  overflowWrap: 'anywhere',
};

interface Props {
  /** The _id of the card or stay. */
  value: string;
  /** Printed beside the code; cards issued before numbering have none. */
  cardNumber?: string | null;
}

// The QR code on the baggage, parking and night stay cards, which the booths' Search Card reads
// from a photo, with the card number to its right. Level Q usually still reads with a small
// smudge or crease on it.
const CardQrCode = ({ value, cardNumber }: Props) => (
  <div style={RowStyle}>
    <QRCode
      type="svg"
      value={value}
      size={Size}
      marginSize={QuietZone}
      errorLevel="Q"
      color="#000000"
      bgColor="#ffffff"
      bordered={false}
      style={QrStyle}
    />
    {cardNumber ? (
      <div style={{ minWidth: 0 }}>
        <div>Card No.</div>
        <div style={CardNumberStyle}>{cardNumber}</div>
      </div>
    ) : null}
  </div>
);

export default CardQrCode;
