import React, { useRef, useState, type CSSProperties } from 'react';
import ReactToPrint from 'react-to-print';
import { AutoComplete, Button, Checkbox, Divider, Input, Space, Spin } from 'antd';
import { PrinterOutlined } from '@ant-design/icons';
import { type RouteComponentProps } from 'react-router';

import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';

import useSecurityCards from '../use-security-cards';
import Cards from './cards';

const CardHeadings = ['لنگر شریف تقسیم', 'گوشت تقسیم', 'پارکنگ'];

const ControlsContainer: CSSProperties = {
  display: 'flex',
  flexFlow: 'row wrap',
  justifyContent: 'space-between',
  width: '100%',
  gap: 16,
};

const InputControlsContainer: CSSProperties = {
  display: 'flex',
  flexFlow: 'column wrap',
  justifyContent: 'flex-start',
  gap: 8,
};

const EmployeeCardsContainer = ({ history, location }: RouteComponentProps) => {
  const cardsRef = useRef<HTMLDivElement | null>(null);
  const [cardHeading, setCardHeading] = useState(CardHeadings[0]);
  const [cardSubHeading, setCardSubHeading] = useState<string | undefined>();
  const [showRoleInfo, setShowRoleInfo] = useState(false);
  useBreadcrumbs(['Security', 'Security Cards', 'Employees', 'Employee Cards']);
  const { cards, loading } = useSecurityCards({
    kind: 'employee',
    cardType: 'identity',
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
      <div style={ControlsContainer}>
        <Space size={8}>
          <ReactToPrint
            content={() => cardsRef.current!}
            trigger={() => (
              <Button size="large" type="primary" icon={<PrinterOutlined />}>
                Print Cards
              </Button>
            )}
          />
          <Button size="large" type="primary" onClick={() => history.goBack()}>
            Back
          </Button>
        </Space>
        <div style={InputControlsContainer}>
          <AutoComplete
            style={{ width: 200 }}
            value={cardHeading}
            options={CardHeadings.map(value => ({ value }))}
            allowClear={false}
            onChange={value => setCardHeading(value)}
          />
          <Input
            placeholder="Sub Heading"
            value={cardSubHeading}
            onChange={event => setCardSubHeading(event.target.value || undefined)}
          />
          <Checkbox checked={showRoleInfo} onChange={e => setShowRoleInfo(e.target.checked)}>
            Show Job Info
          </Checkbox>
        </div>
      </div>
      <Divider />
      <div ref={cardsRef}>
        <Cards
          cardHeading={cardHeading}
          cardSubHeading={cardSubHeading}
          showRoleInfo={showRoleInfo}
          cards={cards}
        />
      </div>
    </>
  );
};

export default EmployeeCardsContainer;
