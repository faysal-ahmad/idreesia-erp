import React, { useState } from 'react';
import { Button, DatePicker, Form, Input, TextArea } from 'antd-mobile';
import { useMutation, useQuery } from '@apollo/client/react';
import { Permissions } from 'meteor/idreesia-common/constants';

import { useCurrentUser, useOnlineStatus } from '../../../hooks';
import {
  NoAccess,
  Page,
  PageEmpty,
  PageError,
  PageLoading,
  showError,
  showSuccess,
  showWarning,
  useNavigateBack,
} from '../../../layout';
import { useParams } from '../../../router';
import { formatDate, formatQuantity, RECEIVABLE_ORDER_STATUSES, toDateInput } from '../../purchasing/format';
import { MOBILE_STORES_ORDER_BY_ID, MOBILE_STORES_POST_RECEIPT } from '../gql';
import { StoresPaths } from '../paths';
import { useStore } from '../store-context';

interface LineValues {
  orderLineId: string;
  received?: string;
  rejected?: string;
  remarks?: string;
}

interface FormValues {
  deliveryNoteNo?: string;
  notes?: string;
  lines: LineValues[];
}

const toNumber = (value?: string) => {
  const number = Number(value);
  return value && Number.isFinite(number) ? number : 0;
};

const REFRESH = [
  'mobileStoresPagedOrders',
  'mobileStoresOrderById',
  'mobileStoresPagedReceipts',
  'mobileStoresPagedRequisitions',
  'mobileStoresRequisitionById',
  'mobileStoresRequisitionOrders',
];

/**
 * A store → an order → Receive goods. Record what arrived (and what was
 * rejected) line by line; posting adds the accepted quantities to the
 * store's stock.
 */
export const ReceiveScreen = () => {
  const { id } = useParams<{ id: string }>();
  const { storeId, can } = useStore();
  const { user } = useCurrentUser();
  const online = useOnlineStatus();
  const backTo = StoresPaths.order(storeId, id);
  const back = useNavigateBack(backTo);
  const [receivedDate, setReceivedDate] = useState(new Date());
  const [dateOpen, setDateOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const { data, loading, error, refetch } = useQuery(MOBILE_STORES_ORDER_BY_ID, {
    variables: { physicalStoreId: storeId, _id: id },
    fetchPolicy: 'network-only',
  });
  const [postReceipt] = useMutation(MOBILE_STORES_POST_RECEIPT, { refetchQueries: REFRESH });

  const order = data?.storeOrderById;
  const page = (body: React.ReactNode) => (
    <Page backTo={backTo} title="Receive goods">
      {body}
    </Page>
  );

  if (!can(Permissions.IN_MANAGE_RECEIPTS)) return page(<NoAccess />);
  if (loading && !order) return page(<PageLoading />);
  if (error && !order) return page(<PageError error={error} onRetry={() => refetch()} />);
  if (!order) return page(<PageEmpty title="Purchase order not found" />);
  if (!RECEIVABLE_ORDER_STATUSES.includes(order.status ?? '')) {
    return page(<PageEmpty description="Goods can't be received against this order." title="Not open for receiving" />);
  }

  // Only lines with goods still due are listed.
  const dueLines = (order.lines ?? []).filter(
    (line): line is NonNullable<typeof line> & { _id: string } =>
      !!line?._id && (line.quantity ?? 0) - (line.receivedQuantity ?? 0) > 0
  );
  if (dueLines.length === 0) {
    return page(<PageEmpty title="Everything on this order has been received" />);
  }
  const remainingOf = (index: number) => (dueLines[index].quantity ?? 0) - (dueLines[index].receivedQuantity ?? 0);

  const save = async (values: FormValues) => {
    const lines = (values.lines ?? [])
      .map(line => ({
        orderLineId: line.orderLineId,
        receivedQuantity: toNumber(line.received),
        rejectedQuantity: toNumber(line.rejected) || undefined,
        remarks: line.remarks?.trim() || undefined,
      }))
      .filter(line => line.receivedQuantity > 0 || (line.rejectedQuantity ?? 0) > 0);
    if (lines.length === 0) {
      showWarning('Enter what was received.', 'Fill in at least one quantity.');
      return;
    }
    const tooMuch = (values.lines ?? []).findIndex((line, index) => toNumber(line.received) > remainingOf(index));
    if (tooMuch >= 0) {
      showWarning(
        'Received more than was ordered.',
        `"${dueLines[tooMuch].description}": only ${formatQuantity(remainingOf(tooMuch))} is still due.`
      );
      return;
    }

    setSaving(true);
    try {
      await postReceipt({
        variables: {
          physicalStoreId: storeId,
          orderId: id,
          receivedDate: toDateInput(receivedDate),
          receivedBy: user?.karkun?._id ?? undefined,
          deliveryNoteNo: values.deliveryNoteNo?.trim() || undefined,
          notes: values.notes?.trim() || undefined,
          lines,
        },
      });
    } catch (postError) {
      showError(postError, 'Could not save the receipt.');
      setSaving(false);
      return;
    }
    setSaving(false);
    showSuccess('Goods received.');
    back();
  };

  return (
    <Page backTo={backTo} title="Receive goods">
      <Form
        footer={
          <Button block color="primary" disabled={!online} loading={saving} type="submit">
            Post receipt
          </Button>
        }
        initialValues={{
          lines: dueLines.map((line, index) => ({
            orderLineId: line._id,
            received: String(remainingOf(index)),
            rejected: '',
          })),
        }}
        layout="vertical"
        mode="card"
        onFinish={save}
      >
        <Form.Header>
          {order.number} · {order.vendorName}
        </Form.Header>
        <Form.Item arrowIcon label="Received on" onClick={() => setDateOpen(true)}>
          <span>{formatDate(String(receivedDate.getTime()))}</span>
        </Form.Item>
        <DatePicker
          max={new Date()}
          title="Received on"
          value={receivedDate}
          visible={dateOpen}
          onClose={() => setDateOpen(false)}
          onConfirm={setReceivedDate}
        />
        <Form.Item label="Delivery note no." name="deliveryNoteNo">
          <Input maxLength={100} placeholder="Optional" />
        </Form.Item>
        <Form.Item label="Notes" name="notes">
          <TextArea autoSize={{ minRows: 2, maxRows: 5 }} maxLength={1000} placeholder="Optional" />
        </Form.Item>

        <Form.Array name="lines" renderHeader={() => null}>
          {fields =>
            fields.map(({ index }) => {
              const line = dueLines[index];
              return (
                <React.Fragment key={line._id}>
                  <Form.Item name={[index, 'orderLineId']} hidden>
                    <Input />
                  </Form.Item>
                  <Form.Header>
                    {line.description}
                    <div className="purchasing-receive-hint">
                      Ordered {formatQuantity(line.quantity)} {line.unit} · received so far{' '}
                      {formatQuantity(line.receivedQuantity ?? 0)}
                    </div>
                  </Form.Header>
                  <Form.Item
                    label={`Received now (${line.unit ?? ''}, up to ${formatQuantity(remainingOf(index))})`}
                    name={[index, 'received']}
                  >
                    <Input inputMode="decimal" type="number" />
                  </Form.Item>
                  <Form.Item label="Rejected" name={[index, 'rejected']}>
                    <Input inputMode="decimal" placeholder="0" type="number" />
                  </Form.Item>
                  <Form.Item label="Remarks" name={[index, 'remarks']}>
                    <Input maxLength={300} placeholder="Optional, e.g. damaged" />
                  </Form.Item>
                </React.Fragment>
              );
            })
          }
        </Form.Array>
      </Form>
    </Page>
  );
};
