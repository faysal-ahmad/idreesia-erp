import React, { useRef, type CSSProperties } from 'react';
import ReactToPrint from 'react-to-print';
import { Button, Divider, Space, Spin } from 'antd';
import { PrinterOutlined } from '@ant-design/icons';
import { type RouteComponentProps } from 'react-router';

import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';

import useSecurityCards from '../use-security-cards';
import Cards from './cards';

const ControlsContainer: CSSProperties = {
  display: 'flex',
  flexFlow: 'row wrap',
  justifyContent: 'space-between',
  width: '100%',
  gap: 16,
};

const EmployeeCardsContainer = ({ history, location }: RouteComponentProps) => {
  const cardsRef = useRef<HTMLDivElement | null>(null);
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
      </div>
      <Divider />
      <div ref={cardsRef}>
        <Cards cards={cards} />
      </div>
    </>
  );
};

export default EmployeeCardsContainer;
