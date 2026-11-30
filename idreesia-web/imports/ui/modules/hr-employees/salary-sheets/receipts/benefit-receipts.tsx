import React, { Component, type CSSProperties } from 'react';

import { Formats } from 'meteor/idreesia-common/constants';
import { formatDate, parseDate } from 'meteor/idreesia-common/utilities/date-fns';
import { filter, sortBy } from 'meteor/idreesia-common/utilities/lodash';
import type { BenefitReceiptSalariesByIdsQuery } from 'meteor/idreesia-common/types/client-operations';
import { Col, Divider, Row } from 'antd';

import { Item } from './item';

type BenefitReceiptRecord = NonNullable<
  NonNullable<BenefitReceiptSalariesByIdsQuery['salariesByIds']>[number]
>;

interface ReceiptsProps {
  salariesByIds?: BenefitReceiptRecord[];
  benefitTypeId: string;
  benefitName: string;
}

const amountOf = (salary: BenefitReceiptRecord, benefitTypeId: string) =>
  (salary.benefits ?? []).find(line => line?.benefitTypeId === benefitTypeId)?.amount ?? 0;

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

/** Receipts for one benefit paid separately, four to a page. */
export default class BenefitReceipts extends Component<ReceiptsProps> {
  getImageColumn = (karkun: NonNullable<BenefitReceiptRecord['karkun']>) =>
    karkun.sharedData?.imageUrl ? (
      <Col order={1}>
        <img
          src={karkun.sharedData.imageUrl}
          style={{ width: '100px' }}
          alt={karkun.sharedData?.name ?? undefined}
        />
      </Col>
    ) : null;

  getBenefitReceipt = (salary: BenefitReceiptRecord) => {
    const { karkun, job } = salary;
    if (!karkun || !job || !salary._id || !salary.month) return null;
    const imageColumn = this.getImageColumn(karkun);
    const sharedData = karkun.sharedData ?? ({} as NonNullable<typeof karkun.sharedData>);
    const displayMonth = formatDate(
      parseDate(`01-${salary.month}`, Formats.DATE_FORMAT),
      'MMM, YYYY'
    );

    return (
      <div key={salary._id} className="form-print-view">
        <Row justify="center" style={HeaderStyle}>
          <div>
            {this.props.benefitName} Receipt - {displayMonth}
          </div>
        </Row>
        <Row justify="start" gutter={10}>
          {imageColumn}
          <Col order={2} style={{ minWidth: '200px' }}>
            <Item label="Name" value={sharedData.name} />
            <Item label="S/O" value={sharedData.parentName} />
            <Item label="CNIC" value={sharedData.cnicNumber || ''} />
            <Item label="Phone" value={sharedData.contactNumber1 || ''} />
            <Item label="Dept." value={job.name} />
          </Col>
          <Col order={3} style={{ minWidth: '200px' }}>
            <Item label="Payment" value={amountOf(salary, this.props.benefitTypeId)} />
            <Item label="Signature" value="" />
          </Col>
        </Row>
        <Divider style={{ margin: '10px' }} />
      </div>
    );
  };

  render() {
    const { salariesByIds, benefitTypeId } = this.props;
    const filteredSalaries = filter(
      salariesByIds ?? [],
      (salary: BenefitReceiptRecord) => amountOf(salary, benefitTypeId) !== 0
    );
    const sortedSalariesByMonth = sortBy(
      filteredSalaries,
      (salary: BenefitReceiptRecord) => salary.karkun?.sharedData?.name
    );

    const receipts = sortedSalariesByMonth
      .map((salary: BenefitReceiptRecord) => this.getBenefitReceipt(salary))
      .filter(Boolean);

    let index = 0;
    const receiptContainers = [];
    const receiptsCopy = [...receipts];
    while (receiptsCopy.length > 0) {
      const receiptsForPage = receiptsCopy.splice(0, 4);
      receiptContainers.push(
        <div key={`container_${index}`} style={ContainerStyle}>
          {receiptsForPage}
        </div>
      );
      receiptContainers.push(
        <div key={`pagebreak_${index}`} className="pagebreak" />
      );
      index++;
    }

    return <div>{receiptContainers}</div>;
  }
}
