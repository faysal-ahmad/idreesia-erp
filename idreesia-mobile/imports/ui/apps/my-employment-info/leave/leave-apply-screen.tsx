import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { Button, DatePicker, Form, Picker, Switch, TextArea } from 'antd-mobile';

import { useOnlineStatus } from '../../../hooks';
import { Page, PageError, PageLoading, showError, showSuccess, useNavigateBack } from '../../../layout';
import { fromPickerDate, todayInKarachi, toPickerDate } from '../../../workspaces/duties-attendance/dates';
import { formatCalendarDate, formatDays } from '../format';
import { MOBILE_MY_APPLY_FOR_LEAVE, MOBILE_MY_LEAVE } from '../gql';
import { MyEmploymentInfoPaths } from '../paths';

interface FormValues {
  leaveTypeId?: string[];
  fromDate?: Date;
  toDate?: Date;
  halfDay?: boolean;
  reason?: string;
}

const REFRESH = ['mobileMyLeave', 'mobileMyLeaveRequest'];

const showDate = (value?: Date | null) => (value ? formatCalendarDate(fromPickerDate(value)) : 'Select a date');

/**
 * My Employment Info → My leave → apply. The request goes to the leave
 * approvers, the same as one HR enters; HR's checks apply (working days, no
 * overlap with another request, within one year).
 */
export const LeaveApplyScreen = () => {
  const online = useOnlineStatus();
  const back = useNavigateBack(MyEmploymentInfoPaths.leave);
  const [form] = Form.useForm<FormValues>();
  const [open, setOpen] = useState<'type' | 'from' | 'to' | null>(null);
  const [saving, setSaving] = useState(false);
  const today = todayInKarachi();
  const year = Number(today.slice(0, 4));

  const { data, loading, error, refetch } = useQuery(MOBILE_MY_LEAVE, {
    variables: { year },
    fetchPolicy: 'cache-and-network',
  });
  const [apply] = useMutation(MOBILE_MY_APPLY_FOR_LEAVE, { refetchQueries: REFRESH });

  const balances = (data?.myLeave?.balances ?? []).filter(
    (balance): balance is NonNullable<typeof balance> => balance != null && balance.isActive !== false
  );
  const typeOptions = balances.map(balance => ({
    label: `${balance.leaveTypeName ?? ''} (${formatDays(balance.remaining)} left)`,
    value: balance.leaveTypeId ?? '',
  }));

  const page = (children: React.ReactNode) => (
    <Page backTo={MyEmploymentInfoPaths.leave} title="Apply for leave">
      {children}
    </Page>
  );

  if (!data && loading) return page(<PageLoading />);
  if (!data && error) return page(<PageError error={error} onRetry={() => refetch()} />);

  const save = async (values: FormValues) => {
    if (!values.leaveTypeId?.[0] || !values.fromDate || !values.toDate) return;
    const fromDate = fromPickerDate(values.fromDate);
    const toDate = fromPickerDate(values.toDate);
    setSaving(true);
    try {
      await apply({
        variables: {
          leaveTypeId: values.leaveTypeId[0],
          fromDate,
          toDate,
          halfDay: fromDate === toDate && !!values.halfDay,
          reason: (values.reason ?? '').trim(),
        },
      });
      showSuccess('Leave request sent for approval.');
      back();
    } catch (saveError) {
      showError(saveError, 'Could not send the leave request.');
    } finally {
      setSaving(false);
    }
  };

  return page(
    <Form
      footer={
        <Button block color="primary" disabled={!online} loading={saving} size="large" type="submit">
          Send for approval
        </Button>
      }
      form={form}
      initialValues={{ fromDate: toPickerDate(today), toDate: toPickerDate(today), halfDay: false }}
      layout="vertical"
      mode="card"
      onFinish={save}
    >
      <Form.Item
        label="Leave type"
        name="leaveTypeId"
        rules={[{ required: true, message: 'Please select the leave type.' }]}
        trigger="onConfirm"
        onClick={() => setOpen('type')}
      >
        <Picker columns={[typeOptions]} title="Leave type" visible={open === 'type'} onClose={() => setOpen(null)}>
          {items => items[0]?.label ?? 'Select a leave type'}
        </Picker>
      </Form.Item>
      <Form.Item
        label="From"
        name="fromDate"
        rules={[{ required: true, message: 'Please select the first day.' }]}
        trigger="onConfirm"
        onClick={() => setOpen('from')}
      >
        <DatePicker
          title="From"
          visible={open === 'from'}
          onClose={() => setOpen(null)}
          onConfirm={value => {
            // Keep the last day on or after the first.
            const to = form.getFieldValue('toDate') as Date | undefined;
            if (!to || to < value) form.setFieldsValue({ toDate: value });
          }}
        >
          {value => showDate(value)}
        </DatePicker>
      </Form.Item>
      <Form.Item
        dependencies={['fromDate']}
        label="To"
        name="toDate"
        rules={[
          { required: true, message: 'Please select the last day.' },
          ({ getFieldValue }) => ({
            validator: (_, value?: Date) => {
              const from = getFieldValue('fromDate') as Date | undefined;
              return value && from && value < from
                ? Promise.reject(new Error('The last day is before the first.'))
                : Promise.resolve();
            },
          }),
        ]}
        trigger="onConfirm"
        onClick={() => setOpen('to')}
      >
        <DatePicker title="To" visible={open === 'to'} onClose={() => setOpen(null)}>
          {value => showDate(value)}
        </DatePicker>
      </Form.Item>
      <Form.Subscribe to={['fromDate', 'toDate']}>
        {({ fromDate, toDate }) =>
          fromDate && toDate && fromPickerDate(fromDate) === fromPickerDate(toDate) ? (
            <Form.Item childElementPosition="right" label="Half day" layout="horizontal" name="halfDay" valuePropName="checked">
              <Switch />
            </Form.Item>
          ) : null
        }
      </Form.Subscribe>
      <Form.Item
        label="Reason"
        name="reason"
        rules={[{ required: true, whitespace: true, message: 'Please enter the reason.' }]}
      >
        <TextArea autoSize={{ minRows: 2, maxRows: 5 }} maxLength={500} placeholder="Why you need the leave" />
      </Form.Item>
    </Form>
  );
};
