import React, { type ReactNode } from 'react';
import dayjs from 'dayjs';
import { Modal } from 'antd';

import { find } from 'meteor/idreesia-common/utilities/lodash';
import { StayReasons } from 'meteor/idreesia-common/constants/security';
import type { SearchVisitorStayByIdQuery } from 'meteor/idreesia-common/types/client-operations';
import { useUserNameMap } from '/imports/ui/modules/security/common/hooks';
import { toPrintedCardVisitor } from '/imports/ui/modules/security/visitor-cards';
import StayCard from '/imports/ui/modules/security/visitor-stays/card/stay-card';

import StayStatusTag from '../stay-status-tag';
import SearchCardDetails, { when, type DetailRow } from './search-card-details';
import type { FoundVisitor } from './search-card-section';

type VisitorStay = NonNullable<SearchVisitorStayByIdQuery['visitorStayById']>;

interface Props {
  stay: VisitorStay;
  /** The visitor it was issued to, as the booth's result card shows them. */
  renderVisitor(person: FoundVisitor): ReactNode;
  onClose(): void;
}

const DATE_FORMAT = 'DD MMM, YYYY';

// A night stay found by its card's number or QR code: the card as printed, the visitor it was issued to,
// and everything recorded about the stay.
const SearchVisitorStayModal = ({ stay, renderVisitor, onClose }: Props) => {
  const userNames = useUserNameMap([stay.createdBy]);
  const fromDate = dayjs(Number(stay.fromDate)).format(DATE_FORMAT);
  const toDate = dayjs(Number(stay.toDate)).format(DATE_FORMAT);
  const days = stay.numOfDays ?? 0;
  const reason = stay.stayReason
    ? find(StayReasons, ({ _id }) => _id === stay.stayReason)?.name
    : null;
  const dutyShift = [stay.dutyName, stay.shiftName].filter(Boolean).join(' - ');

  const rows: DetailRow[] = [
    { label: 'Status', value: <StayStatusTag stay={stay} /> },
    { label: 'Card No.', value: stay.cardNumber },
    {
      label: 'Dates',
      value: `${fromDate === toDate ? fromDate : `${fromDate} - ${toDate}`} (${days} ${
        days === 1 ? 'day' : 'days'
      })`,
    },
    { label: 'Reason', value: reason },
    { label: 'Allowed By', value: stay.stayAllowedBy },
    { label: 'Duty / Shift', value: dutyShift },
    {
      label: 'Issued',
      value: when(stay.createdAt, stay.createdBy ? userNames[stay.createdBy] : null),
    },
  ];
  if (stay.cancelledDate) {
    rows.push({
      label: 'Cancelled',
      value: dayjs(Number(stay.cancelledDate)).format(DATE_FORMAT),
    });
  }

  return (
    <Modal
      open
      title="Night Stay Card"
      width={1040}
      centered
      footer={null}
      onCancel={onClose}
      className="search-card-modal"
    >
      <div className="search-card-layout">
        <div className="search-card-printed">
          <StayCard visitor={toPrintedCardVisitor(stay.refVisitor)} visitorStay={stay} />
        </div>
        <div className="search-card-visitor">
          {stay.refVisitor ? renderVisitor(stay.refVisitor) : null}
        </div>
        <SearchCardDetails rows={rows} />
      </div>
    </Modal>
  );
};

export default SearchVisitorStayModal;
