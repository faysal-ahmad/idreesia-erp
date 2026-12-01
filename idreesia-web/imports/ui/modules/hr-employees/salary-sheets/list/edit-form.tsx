import React from 'react';
import { Button, Col, Descriptions, Divider, Form, InputNumber, Row, Typography } from 'antd';
import { CloseCircleOutlined, SaveOutlined } from '@ant-design/icons';

import {
  LoanTypeNames,
  type LoanTypeValue,
} from 'meteor/idreesia-common/constants/hr/payments';
import type { UpdateSalaryMutationVariables } from 'meteor/idreesia-common/types/client-operations';

import { formatAmount } from '../../common/payments/payments-display';
import { benefitAmount, toBenefitLines, useBenefitTypes } from '../../benefits';

const formItemLayout = {
  labelCol: { span: 12 },
  wrapperCol: { span: 12 },
};

export interface EditableSalary {
  _id: string;
  salary?: number | null;
  benefits?: Array<{ benefitTypeId?: string | null; amount?: number | null } | null> | null;
  otherDeduction?: number | null;
  arrears?: number | null;
  openingLoan?: number | null;
  newLoan?: number | null;
  closingLoan?: number | null;
  loanDeduction?: number | null;
  loanDeductions?: Array<{ loanId?: string | null; amount?: number | null } | null> | null;
  bonuses?: Array<{ bonusId?: string | null; name?: string | null; amount?: number | null } | null> | null;
  deductibleLoans?: Array<{
    _id?: string | null;
    loanType?: string | null;
    amount?: number | null;
    outstanding?: number | null;
    reason?: string | null;
  } | null> | null;
}

interface EditFormProps {
  salary: EditableSalary;
  handleSave(values: UpdateSalaryMutationVariables): void;
  handleCancel(): void;
}

const loanField = (loanId: string) => `loan_${loanId}`;
const benefitField = (benefitTypeId: string) => `benefit_${benefitTypeId}`;

/**
 * Edits a salary row. Loans are deducted per loan; the opening, new and
 * closing loan amounts come from the loan register (shown on the sheet).
 * Bonuses come from bonus runs and are changed there. The salary and
 * benefits are the employee's pay: changing them here changes it from this
 * month on, and it shows in their history.
 */
const EditForm = ({ salary, handleSave, handleCancel }: EditFormProps) => {
  const { benefitTypes } = useBenefitTypes();
  // Active benefits, and any inactive one this row already has.
  const benefitFields = benefitTypes.filter(
    type => type.isActive || benefitAmount(salary.benefits, type._id) > 0
  );
  const deducted = new Map(
    (salary.loanDeductions ?? []).map(line => [line?.loanId ?? '', line?.amount ?? 0])
  );
  const loans = (salary.deductibleLoans ?? []).filter(loan => !!loan?._id);
  // A row from before the loan register keeps its old loan figures.
  const legacyRow = !salary.loanDeductions;
  const bonuses = (salary.bonuses ?? []).filter(Boolean);

  const initialValues: Record<string, number> = {
    salary: salary.salary ?? 0,
    otherDeduction: salary.otherDeduction ?? 0,
    arrears: salary.arrears ?? 0,
  };
  for (const loan of loans) initialValues[loanField(loan!._id!)] = deducted.get(loan!._id!) ?? 0;
  for (const type of benefitFields) {
    initialValues[benefitField(type._id)] = benefitAmount(salary.benefits, type._id);
  }

  const handleFinish = (values: Record<string, number | null>) => {
    handleSave({
      _id: salary._id,
      salary: values.salary || 0,
      benefits: toBenefitLines(
        Object.fromEntries(benefitFields.map(type => [type._id, values[benefitField(type._id)]]))
      ),
      otherDeduction: values.otherDeduction || 0,
      arrears: values.arrears || 0,
      loanDeductions:
        legacyRow && !loans.length
          ? null
          : loans.map(loan => ({
              loanId: loan!._id!,
              amount: values[loanField(loan!._id!)] || 0,
            })),
    });
  };

  return (
    <Form
      key={benefitFields.map(type => type._id).join(',')}
      layout="horizontal"
      onFinish={handleFinish}
      initialValues={initialValues}
      style={{ width: '100%' }}
    >
      <Typography.Paragraph type="secondary">
        Changing the salary or a benefit changes the employee&apos;s pay from this month on, and
        is recorded in their history.
      </Typography.Paragraph>
      <Row gutter={24}>
        <Col span={12}>
          <Form.Item name="salary" label="Salary" {...formItemLayout}>
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
          {benefitFields.map(type => (
            <Form.Item
              key={type._id}
              name={benefitField(type._id)}
              label={type.name}
              {...formItemLayout}
            >
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
          ))}
          <Form.Item name="otherDeduction" label="Other Deduction" {...formItemLayout}>
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="arrears" label="Arrears" {...formItemLayout}>
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
        </Col>
        <Col span={12}>
          {bonuses.length ? (
            <Descriptions
              column={1}
              size="small"
              items={bonuses.map(bonus => ({
                key: bonus!.bonusId ?? '',
                label: bonus!.name,
                children: formatAmount(bonus!.amount),
              }))}
            />
          ) : null}
        </Col>
      </Row>

      <Divider plain style={{ margin: '8px 0 16px' }}>
        Loan Deductions
      </Divider>
      {loans.length ? (
        loans.map(loan => {
          const already = deducted.get(loan!._id!) ?? 0;
          const max = (loan!.outstanding ?? 0) + already;
          return (
            <Form.Item
              key={loan!._id}
              name={loanField(loan!._id!)}
              label={`${LoanTypeNames[loan!.loanType as LoanTypeValue] ?? 'Loan'} of ${formatAmount(loan!.amount)}`}
              extra={`Can deduct up to ${formatAmount(max)}${loan!.reason ? ` · ${loan!.reason}` : ''}`}
              labelCol={{ span: 8 }}
              wrapperCol={{ span: 8 }}
            >
              <InputNumber min={0} max={max} style={{ width: '100%' }} />
            </Form.Item>
          );
        })
      ) : (
        <Typography.Text type="secondary">
          {legacyRow && salary.loanDeduction
            ? `Loan deduction of ${formatAmount(salary.loanDeduction)} from the old salary sheets.`
            : 'No loans to deduct.'}
        </Typography.Text>
      )}

      <Row justify="end" style={{ marginTop: 16 }}>
        <Button size="large" type="default" icon={<CloseCircleOutlined />} onClick={handleCancel}>
          Cancel
        </Button>
        &nbsp;
        <Button size="large" type="primary" icon={<SaveOutlined />} htmlType="submit">
          Save
        </Button>
      </Row>
    </Form>
  );
};

export default EditForm;
