import React, { useRef } from 'react';
import { type RouteComponentProps } from 'react-router';
import { useQuery } from '@apollo/client/react';
import ReactToPrint from 'react-to-print';
import { Button, Divider, Empty, Spin } from 'antd';
import { PrinterOutlined } from '@ant-design/icons';

import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';

import { BONUS_RUN_BY_ID } from './gql';
import BonusReceipts, { type BonusReceiptLine } from './receipts';

type Props = RouteComponentProps<{ runId: string }>;

/** Prints the receipts of a separately paid bonus run. */
const BonusReceiptsContainer = ({ match, history }: Props) => {
  const { data, loading } = useQuery(BONUS_RUN_BY_ID, { variables: { _id: match.params.runId } });
  const run = data?.bonusRunById;
  useDynamicBreadcrumbs(['HR - Employees', 'Bonuses', run?.name || 'Bonus Run', 'Receipts']);
  const receiptsRef = useRef<any>(null);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!run?._id) return <Empty description="Bonus run not found" style={{ padding: '80px 0' }} />;

  return (
    <>
      <ReactToPrint
        content={() => receiptsRef.current}
        trigger={() => (
          <Button size="large" type="primary" icon={<PrinterOutlined />}>
            Print Receipts
          </Button>
        )}
      />
      &nbsp;
      <Button size="large" onClick={() => history.goBack()}>
        Back
      </Button>
      <Divider />
      <BonusReceipts
        ref={receiptsRef}
        runName={run.name ?? ''}
        month={run.month ?? ''}
        lines={(run.lines ?? []).filter(Boolean) as BonusReceiptLine[]}
      />
    </>
  );
};

export default BonusReceiptsContainer;
