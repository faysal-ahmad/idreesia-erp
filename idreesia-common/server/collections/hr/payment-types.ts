/* Document types of the HR - Employees payroll collections. */

type LooseRecord = Record<string, any>;

interface Audited {
  createdAt?: Date;
  createdBy?: string;
  updatedAt?: Date;
  updatedBy?: string;
}

export interface BenefitLine {
  benefitTypeId: string;
  amount: number;
}

export interface SalaryDocument extends LooseRecord, Audited {
  _id: string;
  karkunId: string;
  jobId?: string;
  month?: string;
  salary?: number;
  openingLoan?: number;
  loanDeduction?: number;
  newLoan?: number;
  closingLoan?: number;
  otherDeduction?: number;
  arrears?: number;
  netPayment?: number;
  benefits?: BenefitLine[];
  loanDeductions?: { loanId: string; amount: number }[];
  bonuses?: { bonusId: string; runId: string; name: string; amount: number }[];
  approvedOn?: Date;
  approvedBy?: string;
}

export interface LoanDocument extends Audited {
  _id: string;
  personId: string;
  loanType: string;
  amount: number;
  installmentAmount: number;
  startMonth?: string | null;
  reason?: string | null;
  status: string;
  approvedAt?: Date;
  approvedBy?: string;
  rejectedAt?: Date;
  rejectedBy?: string;
  rejectionReason?: string | null;
  cancelledAt?: Date;
  cancelledBy?: string;
  disbursedOn?: Date;
  disbursedBy?: string;
  settledOn?: Date;
  writtenOffAt?: Date;
  writtenOffBy?: string;
  isLegacy?: boolean;
  version: number;
}

export interface LoanTransactionDocument extends Audited {
  _id: string;
  loanId: string;
  personId: string;
  month: string;
  date: Date;
  amount: number;
  type: string;
  source: string;
  salaryId?: string;
  writeOffId?: string;
  remarks?: string;
}

export interface LoanWriteOffDocument extends Audited {
  _id: string;
  loanId: string;
  personId: string;
  amount: number;
  reason: string;
  status: string;
  approvedAt?: Date;
  approvedBy?: string;
  rejectedAt?: Date;
  rejectedBy?: string;
  rejectionReason?: string | null;
  cancelledAt?: Date;
  cancelledBy?: string;
  version: number;
}

export interface BonusTypeDocument extends Audited {
  _id: string;
  name: string;
  defaultBasis: string;
  defaultValue: number;
  isActive: boolean;
}

export interface BenefitTypeDocument extends Audited {
  _id: string;
  name: string;
  payment: string;
  isActive: boolean;
}

export interface BonusRunDocument extends Audited {
  _id: string;
  name: string;
  bonusTypeId: string;
  month: string;
  basis: string;
  value: number;
  paymentMode: string;
  salaryMonth?: string | null;
  remarks?: string | null;
  status: string;
  approvedAt?: Date;
  approvedBy?: string;
  paidOn?: Date;
  cancelledAt?: Date;
  cancelledBy?: string;
  version: number;
}

export interface BonusDocument extends Audited {
  _id: string;
  runId: string;
  personId: string;
  amount: number;
  basisSalary?: number;
  jobId?: string;
  remarks?: string | null;
  salaryId?: string;
  paidOn?: Date;
}
