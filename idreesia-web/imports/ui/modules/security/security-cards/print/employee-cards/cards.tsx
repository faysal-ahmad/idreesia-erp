import React, { Component } from 'react';
import Barcode from 'react-barcode';

import { barcodeOptions, PageStyle } from '../barcode-options';
import type { PrintCard } from '../use-security-cards';

// Employee cards: long-lived cards carrying the employee's stored barcode.
// The heading is the employee's job (its Urdu name when it has one).

interface CardsProps {
  cards?: PrintCard[];
}

const CARDS_PER_PAGE = 9;

export default class Cards extends Component<CardsProps> {
  getImage = (card: PrintCard) => (
    <div className="mehfil_card_picture">
      {card.imageUrl ? (
        <img src={card.imageUrl} style={{ maxHeight: '100%', width: 'auto' }} alt={card.name} />
      ) : (
        <div style={{ height: '100%', width: 'auto' }} />
      )}
    </div>
  );

  getCardMarkup(card: PrintCard) {
    return (
      <div key={card._id} className="mehfil_card" style={{ height: 325 }}>
        <div className="mehfil_card_heading">{card.roleName}</div>
        {this.getImage(card)}
        <h1 className="mehfil_card_name">{card.name}</h1>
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
