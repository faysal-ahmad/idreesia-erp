import React, { Component } from 'react';
import Barcode from 'react-barcode';

import { barcodeOptions, PageStyle } from '../barcode-options';
import type { PrintCard } from '../use-security-cards';

interface CardsProps {
  // The meeting, 'yyyy-MM-dd' (always the 1st of a month).
  meetingDate?: string | null;
  cards?: PrintCard[];
}

const CARDS_PER_PAGE = 12;

const MonthTranslations = [
  'جنوری',
  'فروری',
  'مارچ',
  'اپریل',
  'مئی',
  'جون',
  'جولائی',
  'اگست',
  'ستمبر',
  'اکتوبر',
  'نومبر',
  'دسمبر',
];

export default class Cards extends Component<CardsProps> {
  getSubHeading = () => {
    const { meetingDate } = this.props;
    const month = meetingDate ? Number(meetingDate.split('-')[1]) : 0;
    const monthName = MonthTranslations[month - 1] ?? '';
    return <div className="subheading_card_k">{` نام مبارک میٹنگ - یکم ${monthName}`}</div>;
  };

  getImage = (card: PrintCard) => {
    const percentage = card.percentage ?? 0;
    const image = card.imageUrl ? (
      <img src={card.imageUrl} style={{ maxHeight: '100%', width: 'auto' }} alt={card.name} />
    ) : (
      <div style={{ height: '100%', width: 'auto' }} />
    );

    return (
      <div className="pic_card_k">
        {image}
        <div className="info_container">
          <div className={percentage > 0 ? 'info_box' : 'info_box hidden'}>{percentage}%</div>
          <div className={card.bloodGroup ? 'info_box' : 'info_box hidden'}>
            {card.bloodGroup}
          </div>
        </div>
      </div>
    );
  };

  getCardMarkup(card: PrintCard) {
    return (
      <div key={card._id} className="card_karkon">
        <div className="heading_card_k">
          <img src="/images/heading.png" alt="heading" />
        </div>
        {this.getSubHeading()}
        {this.getImage(card)}
        <h1 className="name_card_k">{card.name}</h1>
        <p className="duty_shift_job">
          {card.roleName}
          <br />
          {(card.shiftNames ?? []).filter(Boolean).join(', ')}
        </p>
        <div className="security_card_barcode">
          <Barcode value={card.barcodeId} {...barcodeOptions} />
        </div>
      </div>
    );
  }

  render() {
    const cards = (this.props.cards ?? []).map(card => this.getCardMarkup(card));
    const pages = [];
    for (let index = 0; index * CARDS_PER_PAGE < cards.length; index++) {
      pages.push(
        <div key={`container_${index}`} style={PageStyle}>
          {cards.slice(index * CARDS_PER_PAGE, (index + 1) * CARDS_PER_PAGE)}
        </div>,
        <div key={`pagebreak_${index}`} className="pagebreak" />
      );
    }
    return <div>{pages}</div>;
  }
}
