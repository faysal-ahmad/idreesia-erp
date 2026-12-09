/*
 * Loans (and salary advances), loan write-offs and bonuses of HR - Employees.
 */

export const LoanType = {
  LOAN: 'loan',
  SALARY_ADVANCE: 'salary-advance',
} as const;
export type LoanTypeValue = (typeof LoanType)[keyof typeof LoanType];
export const LOAN_TYPES = Object.values(LoanType);
export const LoanTypeNames: Record<LoanTypeValue, string> = {
  loan: 'Loan',
  'salary-advance': 'Salary Advance',
};

export const LoanStatus = {
  REQUESTED: 'requested',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  CANCELLED: 'cancelled',
  ACTIVE: 'active',
  SETTLED: 'settled',
  WRITTEN_OFF: 'written-off',
} as const;
export type LoanStatusValue = (typeof LoanStatus)[keyof typeof LoanStatus];
export const LOAN_STATUSES = Object.values(LoanStatus);
export const LoanStatusNames: Record<LoanStatusValue, string> = {
  requested: 'Requested',
  approved: 'Approved',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
  active: 'Active',
  settled: 'Settled',
  'written-off': 'Written Off',
};

export const LoanTransactionType = {
  DISBURSEMENT: 'disbursement',
  REPAYMENT: 'repayment',
  ADJUSTMENT: 'adjustment',
  WRITE_OFF: 'write-off',
} as const;
export type LoanTransactionTypeValue =
  (typeof LoanTransactionType)[keyof typeof LoanTransactionType];
export const LOAN_TRANSACTION_TYPES = Object.values(LoanTransactionType);
export const LoanTransactionTypeNames: Record<LoanTransactionTypeValue, string> = {
  disbursement: 'Disbursement',
  repayment: 'Repayment',
  adjustment: 'Adjustment',
  'write-off': 'Write-off',
};

export const LoanTransactionSource = {
  SALARY: 'salary',
  MANUAL: 'manual',
  MIGRATION: 'migration',
} as const;
export type LoanTransactionSourceValue =
  (typeof LoanTransactionSource)[keyof typeof LoanTransactionSource];
export const LOAN_TRANSACTION_SOURCES = Object.values(LoanTransactionSource);

export const LoanWriteOffStatus = {
  REQUESTED: 'requested',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  CANCELLED: 'cancelled',
} as const;
export type LoanWriteOffStatusValue =
  (typeof LoanWriteOffStatus)[keyof typeof LoanWriteOffStatus];
export const LOAN_WRITE_OFF_STATUSES = Object.values(LoanWriteOffStatus);
export const LoanWriteOffStatusNames: Record<LoanWriteOffStatusValue, string> = {
  requested: 'Requested',
  approved: 'Approved',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
};

export const BonusBasis = {
  SALARY_MULTIPLE: 'salary-multiple',
  FIXED: 'fixed',
} as const;
export type BonusBasisValue = (typeof BonusBasis)[keyof typeof BonusBasis];
export const BONUS_BASES = Object.values(BonusBasis);
export const BonusBasisNames: Record<BonusBasisValue, string> = {
  'salary-multiple': 'Multiple of salary',
  fixed: 'Fixed amount',
};

export const BonusPaymentMode = {
  SEPARATE: 'separate',
  WITH_SALARY: 'with-salary',
} as const;
export type BonusPaymentModeValue =
  (typeof BonusPaymentMode)[keyof typeof BonusPaymentMode];
export const BONUS_PAYMENT_MODES = Object.values(BonusPaymentMode);
export const BonusPaymentModeNames: Record<BonusPaymentModeValue, string> = {
  separate: 'Paid separately',
  'with-salary': 'With salary',
};

export const BonusRunStatus = {
  DRAFT: 'draft',
  // Sent for approval; locked until it is approved or comes back to draft.
  SUBMITTED: 'submitted',
  APPROVED: 'approved',
  PAID: 'paid',
  CANCELLED: 'cancelled',
} as const;
export type BonusRunStatusValue =
  (typeof BonusRunStatus)[keyof typeof BonusRunStatus];
export const BONUS_RUN_STATUSES = Object.values(BonusRunStatus);
export const BonusRunStatusNames: Record<BonusRunStatusValue, string> = {
  draft: 'Draft',
  submitted: 'Submitted',
  approved: 'Approved',
  paid: 'Paid',
  cancelled: 'Cancelled',
};

export const BenefitPayment = {
  SEPARATE: 'separate',
  WITH_SALARY: 'with-salary',
} as const;
export type BenefitPaymentValue = (typeof BenefitPayment)[keyof typeof BenefitPayment];
export const BENEFIT_PAYMENTS = Object.values(BenefitPayment);
export const BenefitPaymentNames: Record<BenefitPaymentValue, string> = {
  separate: 'Paid separately',
  'with-salary': 'With salary',
};

/** The benefit type seeded by migration 12, which rashan madad moved into. */
export const RASHAN_MADAD_BENEFIT_NAME = 'Rashan Madad';
