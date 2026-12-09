import { BenefitPayment, LoanStatus } from 'meteor/idreesia-common/constants/hr/payments';
import { BenefitTypes, Loans, Salaries } from 'meteor/idreesia-common/server/collections/hr';

import { getPayForMonth } from './employee-pay';
import { getLoanOutstandings, getPersonOutstanding } from './loan-ledger';
import { payrollMonthIndex, payrollMonthOf } from './payroll-months';
import {
  getCurrentEmployeePerson,
  karachiDate,
  loadJobs,
  type SelfServiceUser,
} from './self-service';

/*
 * Employee self-service: the signed-in employee's own pay (My Pay in the
 * mobile app). Their current pay, their salary rows month by month and their
 * loans. Read for the caller's own person only; bank details and the card
 * are never returned.
 */

export interface MyPayLine {
  name: string;
  amount: number;
}

export interface MyBenefitLine extends MyPayLine {
  /** Paid on its own receipt, not added to the net payment. */
  paidSeparately: boolean;
}

export interface MySalary {
  _id: string;
  /** MM-YYYY */
  month: string;
  /** The month hasn't ended yet, so the row may still change. */
  isCurrentMonth: boolean;
  jobName: string | null;
  salary: number;
  benefits: MyBenefitLine[];
  bonuses: MyPayLine[];
  arrears: number;
  otherDeduction: number;
  loanDeduction: number;
  netPayment: number;
  openingLoan: number;
  newLoan: number;
  closingLoan: number;
}

export interface MyLoan {
  _id: string;
  loanType: string;
  amount: number;
  installmentAmount: number;
  /** MM-YYYY */
  startMonth: string | null;
  status: string;
  reason: string | null;
  rejectionReason: string | null;
  /** YYYY-MM-DD */
  disbursedOn: string | null;
  settledOn: string | null;
  /** What is still owed; 0 for a loan that never ran. */
  outstanding: number;
  createdAt: Date | null;
}

export interface MyPay {
  year: number;
  /** The pay in effect this month. */
  currentSalary: number;
  currentBenefits: MyBenefitLine[];
  /** All loans together. */
  loanOutstanding: number;
  /** The year's salary rows, newest month first. */
  salaries: MySalary[];
  /** Every loan, newest first. */
  loans: MyLoan[];
}

interface SalaryDoc {
  _id: string;
  month: string;
  jobId?: string | null;
  salary?: number | null;
  benefits?: Array<{ benefitTypeId: string; amount: number }> | null;
  bonuses?: Array<{ name: string; amount: number }> | null;
  arrears?: number | null;
  otherDeduction?: number | null;
  loanDeduction?: number | null;
  netPayment?: number | null;
  openingLoan?: number | null;
  newLoan?: number | null;
  closingLoan?: number | null;
}

const amount = (value?: number | null) => Number(value ?? 0);

async function benefitTypes(ids: string[]) {
  const unique = [...new Set(ids.filter(Boolean))];
  if (unique.length === 0) return new Map<string, { name: string; payment: string }>();
  const types = (await BenefitTypes.find({ _id: { $in: unique } }).fetchAsync()) as Array<{
    _id: string;
    name: string;
    payment: string;
  }>;
  return new Map(types.map(type => [type._id, type]));
}

async function toBenefitLines(
  lines: Array<{ benefitTypeId: string; amount: number }> | null | undefined
): Promise<MyBenefitLine[]> {
  const types = await benefitTypes((lines ?? []).map(line => line.benefitTypeId));
  return (lines ?? []).map(line => {
    const type = types.get(line.benefitTypeId);
    return {
      name: type?.name ?? '',
      amount: amount(line.amount),
      paidSeparately: type?.payment === BenefitPayment.SEPARATE,
    };
  });
}

async function toMySalaries(rows: SalaryDoc[]): Promise<MySalary[]> {
  const currentMonth = payrollMonthOf(new Date());
  const jobs = await loadJobs(rows.map(row => row.jobId));
  return Promise.all(
    rows.map(async row => ({
      _id: row._id,
      month: row.month,
      isCurrentMonth: row.month === currentMonth,
      jobName: row.jobId ? jobs.get(row.jobId)?.name ?? null : null,
      salary: amount(row.salary),
      benefits: await toBenefitLines(row.benefits),
      bonuses: (row.bonuses ?? []).map(bonus => ({ name: bonus.name, amount: amount(bonus.amount) })),
      arrears: amount(row.arrears),
      otherDeduction: amount(row.otherDeduction),
      loanDeduction: amount(row.loanDeduction),
      netPayment: amount(row.netPayment),
      openingLoan: amount(row.openingLoan),
      newLoan: amount(row.newLoan),
      closingLoan: amount(row.closingLoan),
    }))
  );
}

/** The employee's pay for a year: current pay, salary rows and loans. */
export async function getMyPay(
  user: SelfServiceUser | null | undefined,
  year: number
): Promise<MyPay | null> {
  if (!Number.isInteger(year) || year < 2000 || year > 2100) return null;
  const person = await getCurrentEmployeePerson(user);
  if (!person) return null;
  const personId = person._id;

  const [pay, loanOutstanding, rows, loans] = await Promise.all([
    getPayForMonth(personId, payrollMonthOf(new Date())),
    getPersonOutstanding(personId),
    Salaries.find({ karkunId: personId, month: { $regex: `^\\d{2}-${year}$` } }).fetchAsync() as unknown as Promise<
      SalaryDoc[]
    >,
    Loans.find({ personId }, { sort: { createdAt: -1 } }).fetchAsync() as unknown as Promise<
      Array<{
        _id: string;
        loanType: string;
        amount: number;
        installmentAmount: number;
        startMonth?: string | null;
        status: string;
        reason?: string | null;
        rejectionReason?: string | null;
        disbursedOn?: Date | null;
        settledOn?: Date | null;
        createdAt?: Date | null;
      }>
    >,
  ]);
  const outstandings = await getLoanOutstandings(loans.map(loan => loan._id));
  const sorted = [...rows].sort((a, b) => payrollMonthIndex(b.month) - payrollMonthIndex(a.month));

  return {
    year,
    currentSalary: amount(pay.salary),
    currentBenefits: await toBenefitLines(pay.benefits),
    loanOutstanding,
    salaries: await toMySalaries(sorted),
    loans: loans.map(loan => ({
      _id: loan._id,
      loanType: loan.loanType,
      amount: amount(loan.amount),
      installmentAmount: amount(loan.installmentAmount),
      startMonth: loan.startMonth ?? null,
      status: loan.status,
      reason: loan.reason ?? null,
      rejectionReason: loan.status === LoanStatus.REJECTED ? loan.rejectionReason ?? null : null,
      disbursedOn: karachiDate(loan.disbursedOn),
      settledOn: karachiDate(loan.settledOn),
      outstanding: outstandings.get(loan._id) ?? 0,
      createdAt: loan.createdAt ?? null,
    })),
  };
}

/** One of the employee's own salary rows; null for anyone else's. */
export async function getMySalary(
  user: SelfServiceUser | null | undefined,
  _id: string
): Promise<MySalary | null> {
  const person = await getCurrentEmployeePerson(user);
  if (!person) return null;
  const row = (await Salaries.findOneAsync({ _id, karkunId: person._id })) as SalaryDoc | undefined;
  if (!row) return null;
  const [mapped] = await toMySalaries([row]);
  return mapped;
}
