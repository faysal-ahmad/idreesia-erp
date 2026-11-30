import React, { Component, type CSSProperties } from 'react';

import { Formats } from 'meteor/idreesia-common/constants';
import { formatDate, parseDate } from 'meteor/idreesia-common/utilities/date-fns';
import { filter, sortBy } from 'meteor/idreesia-common/utilities/lodash';
import type { SalaryReceiptSalariesByIdsQuery } from 'meteor/idreesia-common/types/client-operations';
import { Col, Divider, Row } from 'antd';

import { Item } from './item';

type SalaryReceiptRecord = NonNullable<
  NonNullable<SalaryReceiptSalariesByIdsQuery['salariesByIds']>[number]
>;

interface ReceiptsProps {
  salariesByIds?: SalaryReceiptRecord[];
  // Benefits paid with salary are part of the net payment, so shown here.
  withSalaryBenefitTypes?: { _id: string; name: string }[];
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

export default class SalaryReceipts extends Component<ReceiptsProps> {
  getImageColumn = (karkun: NonNullable<SalaryReceiptRecord['karkun']>) =>
    karkun.sharedData?.imageUrl ? (
      <Col order={1}>
        <img
          src={karkun.sharedData.imageUrl}
          style={{ width: '100px' }}
          alt={karkun.sharedData?.name ?? undefined}
        />
      </Col>
    ) : null;

  getSalaryReceipts = (salary: SalaryReceiptRecord) => {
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
          <div>Salary Receipt - {displayMonth}</div>
        </Row>
        <Row justify="start" gutter={10}>
          {imageColumn}
          <Col order={2} style={{ minWidth: '150px' }}>
            <Item label="Name" value={sharedData.name} />
            <Item label="S/O" value={sharedData.parentName} />
            <Item label="CNIC" value={sharedData.cnicNumber || ''} />
            <Item label="Phone" value={sharedData.contactNumber1 || ''} />
            <Item label="Dept." value={job.name} />
          </Col>
          <Col order={3} style={{ minWidth: '150px' }}>
            <Item label="Salary" value={salary.salary} />
            <Item label="L/OB" value={salary.openingLoan || 0} />
            <Item label="Loan Ded." value={salary.loanDeduction || 0} />
            <Item label="Other Ded." value={salary.otherDeduction || 0} />
            <Item label="New Loan" value={salary.newLoan || 0} />
          </Col>
          <Col order={4} style={{ minWidth: '150px' }}>
            <Item label="L/CB" value={salary.closingLoan || 0} />
            <Item label="Arrears" value={salary.arrears || 0} />
            {(this.props.withSalaryBenefitTypes ?? []).map(type => {
              const line = (salary.benefits ?? []).find(item => item?.benefitTypeId === type._id);
              return line?.amount ? (
                <Item key={type._id} label={type.name} value={line.amount} />
              ) : null;
            })}
            {(salary.bonuses ?? []).map(bonus =>
              bonus ? <Item key={bonus.bonusId} label={bonus.name ?? 'Bonus'} value={bonus.amount} /> : null
            )}
            <Item label="Net Payment" value={salary.netPayment || 0} />
            <Item label="Signature" value="" />
          </Col>
        </Row>
        <Divider style={{ margin: '10px' }} />
      </div>
    );
  };

  render() {
    const { salariesByIds } = this.props;
    const filteredSalaries = filter(
      salariesByIds ?? [],
      (salary: SalaryReceiptRecord) => salary.netPayment !== 0
    );
    const sortedSalariesByMonth = sortBy(
      filteredSalaries,
      (salary: SalaryReceiptRecord) => salary.karkun?.sharedData?.name
    );

    const receipts = sortedSalariesByMonth
      .map((salary: SalaryReceiptRecord) => this.getSalaryReceipts(salary))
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
