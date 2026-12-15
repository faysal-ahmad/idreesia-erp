import React, { useRef } from 'react';
import ReactToPrint from 'react-to-print';
import { Button, Modal } from 'antd';
import { PrinterOutlined } from '@ant-design/icons';

import PrintedCard, { type PrintedCardData, type PrintedCardVisitor } from './printed-card';

interface Props {
  visitor: PrintedCardVisitor;
  card: PrintedCardData;
  onClose(): void;
}

// A baggage or parking card ready to print, with Print and Close under it - as the Night Stay
// Card is shown.
const PrintCardModal = ({ visitor, card, onClose }: Props) => {
  const cardRef = useRef<HTMLDivElement | null>(null);

  return (
    <Modal open closable={false} width={400} footer={null} onCancel={onClose}>
      <div ref={cardRef}>
        <PrintedCard visitor={visitor} card={card} />
      </div>
      <div style={{ paddingTop: '5px' }}>
        <ReactToPrint
          trigger={() => (
            <Button type="primary" size="large">
              <PrinterOutlined />
              Print
            </Button>
          )}
          content={() => cardRef.current as HTMLElement}
        />
        &nbsp;
        <Button size="large" type="default" onClick={onClose}>
          Close
        </Button>
      </div>
    </Modal>
  );
};

export default PrintCardModal;
