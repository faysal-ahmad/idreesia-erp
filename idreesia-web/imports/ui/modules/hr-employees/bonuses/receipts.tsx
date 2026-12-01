import React, { Component, type CSSProperties } from 'react';
import { Col, Divider, Row } from 'antd';

import { Item } from '../salary-sheets/receipts/item';
import { formatAmount, formatPayrollMonth } from '../common/payments/payments-display';

export interface BonusReceiptLine {
  _id?: string | null;
  amount?: number | null;
  person?: {
    sharedData?: {
      name?: string | null;
      parentName?: string | null;
      imageUrl?: string | null;
      cnicNumber?: string | null;
    } | null;
  } | null;
  job?: { name?: string | null } | null;
}

interface Props {
  runName: string;
  month: string;
  lines: BonusReceiptLine[];
}

const ContainerStyle: CSSProperties = {
  display: 'flex',
  flexFlow: 'column nowrap',
  justifyContent: 'center',
  width: '800px',
  padding: '20px',
};

const HeaderStyle: CSSProperties = {
  fontSize: 20,
  border: 'solid',
};

/** Printable receipts for a bonus run, four to a page (the Eid receipt layout). */
export default class BonusReceipts extends Component<Props> {
  getReceipt = (line: BonusReceiptLine) => {
    const sharedData = line.person?.sharedData ?? {};
    return (
      <div key={line._id ?? undefined} className="form-print-view">
        <Row justify="center" style={HeaderStyle}>
          <div>
            {this.props.runName} - {formatPayrollMonth(this.props.month)}
          </div>
        </Row>
        <Row justify="start" gutter={10}>
          {sharedData.imageUrl ? (
            <Col order={1}>
              <img src={sharedData.imageUrl} style={{ width: '100px' }} alt={sharedData.name ?? undefined} />
            </Col>
          ) : null}
          <Col order={2} style={{ minWidth: '200px' }}>
            <Item label="Name" value={sharedData.name} />
            <Item label="S/O" value={sharedData.parentName} />
            <Item label="CNIC" value={sharedData.cnicNumber || ''} />
            <Item label="Dept." value={line.job?.name ?? ''} />
          </Col>
          <Col order={3} style={{ minWidth: '200px' }}>
            <Item label="Bonus" value={formatAmount(line.amount)} />
            <Item label="Signature" value="" />
          </Col>
        </Row>
        <Divider style={{ margin: '10px' }} />
      </div>
    );
  };

  render() {
    const receipts = [...this.props.lines]
      .filter(line => (line.amount ?? 0) > 0)
      .sort((a, b) =>
        (a.person?.sharedData?.name ?? '').localeCompare(b.person?.sharedData?.name ?? '')
      )
      .map(this.getReceipt);

    const pages = [];
    for (let index = 0; index * 4 < receipts.length; index++) {
      pages.push(
        <div key={`container_${index}`} style={ContainerStyle}>
          {receipts.slice(index * 4, index * 4 + 4)}
        </div>,
        <div key={`pagebreak_${index}`} className="pagebreak" />
      );
    }
    return <div>{pages}</div>;
  }
}
