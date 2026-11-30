import React, { useRef } from 'react';
import ReactToPrint from 'react-to-print';
import { Button, Divider, Spin } from 'antd';
import { PrinterOutlined } from '@ant-design/icons';
import { type RouteComponentProps } from 'react-router';

import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';

import type { SecurityCardKind } from '../../common';
import useSecurityCards from '../use-security-cards';
import Cards from './cards';

type Props = RouteComponentProps & { kind: SecurityCardKind };

// Naam-i-Mubarik meeting cards, for karkuns and employees alike.
const CardsContainer = ({ kind, history, location }: Props) => {
  const cardsRef = useRef<Cards | null>(null);
  useBreadcrumbs([
    'Security',
    'Security Cards',
    kind === 'karkun' ? 'Karkuns' : 'Employees',
    'Meeting Cards',
  ]);
  const { cards, meetingDate, loading } = useSecurityCards({
    kind,
    cardType: 'meeting',
    history,
    location,
  });

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <>
      <ReactToPrint
        content={() => cardsRef.current!}
        trigger={() => (
          <Button size="large" type="primary" icon={<PrinterOutlined />}>
            Print Cards
          </Button>
        )}
      />
      &nbsp;
      <Button size="large" type="primary" onClick={() => history.goBack()}>
        Back
      </Button>
      <Divider />
      <Cards ref={cardsRef} meetingDate={meetingDate} cards={cards} />
    </>
  );
};

export const KarkunsMeetingCards = (props: RouteComponentProps) => (
  <CardsContainer {...props} kind="karkun" />
);

export const EmployeesMeetingCards = (props: RouteComponentProps) => (
  <CardsContainer {...props} kind="employee" />
);
