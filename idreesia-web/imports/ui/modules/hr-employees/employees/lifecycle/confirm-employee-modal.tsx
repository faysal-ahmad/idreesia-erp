import React, { useEffect } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import { Alert, DatePicker, Form, Input, Modal } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  AppraisalStatus,
  AppraisalStatusNames,
  InductionStatus,
  type AppraisalStatusValue,
} from 'meteor/idreesia-common/constants/hr/qms';

import {
  describeOverallRating,
  formatOverallRating,
} from '../../appraisals/appraisal-status-tag';
import { PROBATION_APPRAISAL } from '../../appraisals/gql';
import { formatQmsDate } from '../../common/qms/qms-display';
import { EMPLOYEE_INDUCTION } from '../../induction/gql';
import { CONFIRM_EMPLOYEE, LIFECYCLE_REFETCH_QUERIES } from '../gql';
import { modalFormLayout, toDateVariable } from './shared';

interface FormValues {
  confirmationDate: Dayjs;
  remarks?: string;
}

interface Props {
  personId: string;
  open: boolean;
  /** Pre-fills the date (the planned probation end), when known. */
  probationEndDate?: Dayjs | null;
  onClose(): void;
}

/** Ends an employee's probation. */
const ConfirmEmployeeModal = ({
  personId,
  open,
  probationEndDate,
  onClose,
}: Props) => {
  const [form] = Form.useForm<FormValues>();
  const [confirmEmployee, { loading }] = useMutation(CONFIRM_EMPLOYEE, {
    refetchQueries: LIFECYCLE_REFETCH_QUERIES,
  });
  // An unfinished induction is worth knowing about, but doesn't block it.
  const { data: inductionData } = useQuery(EMPLOYEE_INDUCTION, {
    variables: { personId },
    skip: !open,
    fetchPolicy: 'network-only',
  });
  // So is the probation appraisal: missing or unfinished is only a warning.
  const { data: appraisalData, loading: appraisalLoading } = useQuery(PROBATION_APPRAISAL, {
    variables: { personId },
    skip: !open,
    fetchPolicy: 'network-only',
  });
  const appraisal = appraisalData?.probationAppraisal;
  const induction = inductionData?.employeeInduction;
  const openItems =
    induction?.status === InductionStatus.OPEN
      ? (induction.items ?? []).filter(item => item && !item.completedOn).length
      : 0;

  useEffect(() => {
    if (open) {
      form.setFieldsValue({
        confirmationDate: probationEndDate ?? dayjs().startOf('day'),
        remarks: undefined,
      });
    }
  }, [open]);

  const handleSave = async () => {
    let values: FormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    try {
      await confirmEmployee({
        variables: {
          personId,
          confirmationDate: toDateVariable(values.confirmationDate) as string,
          remarks: values.remarks || null,
        },
      });
      message.success('Employee confirmed', 2);
      onClose();
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  return (
    <Modal
      title="Confirm Employee"
      open={open}
      okText="Confirm"
      confirmLoading={loading}
      onOk={handleSave}
      onCancel={onClose}
      forceRender
    >
      {openItems ? (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          message={`The induction is not finished: ${openItems} ${openItems === 1 ? 'item is' : 'items are'} still to do.`}
        />
      ) : null}
      {!appraisalLoading && appraisalData ? (
        <Alert
          type={appraisal?.status === AppraisalStatus.CLOSED ? 'info' : 'warning'}
          showIcon
          style={{ marginBottom: 16 }}
          message={
            appraisal?._id
              ? `Probation appraisal (${formatQmsDate(appraisal.periodFrom)} - ${formatQmsDate(
                  appraisal.periodTo
                )}): ${
                  AppraisalStatusNames[appraisal.status as AppraisalStatusValue] ?? appraisal.status
                }${
                  appraisal.overallRating != null
                    ? `, rated ${formatOverallRating(appraisal.overallRating)} (${describeOverallRating(
                        appraisal.overallRating,
                        appraisal.ratingLabels
                      )})`
                    : ''
                }.`
              : 'No probation appraisal has been recorded for this employment.'
          }
        />
      ) : null}
      <Form form={form} layout="horizontal" style={{ width: '100%' }}>
        <Form.Item
          name="confirmationDate"
          label="Confirmation Date"
          rules={[{ required: true, message: 'Please enter the date.' }]}
          {...modalFormLayout}
        >
          <DatePicker format="DD MMM YYYY" style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="remarks" label="Remarks" {...modalFormLayout}>
          <Input.TextArea rows={2} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ConfirmEmployeeModal;
