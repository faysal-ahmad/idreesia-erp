import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  LoanStatus,
  type LoanStatusValue,
  LoanTransactionSource,
  LoanTransactionType,
  LoanType,
  LOAN_TYPES,
  LoanWriteOffStatus,
  type LoanWriteOffStatusValue,
} from 'meteor/idreesia-common/constants/hr/payments';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Loans,
  LoanTransactions,
  LoanWriteOffs,
} from 'meteor/idreesia-common/server/collections/hr';

import { createAuditLog } from '../common/audit-logs';
import { moveStatus } from '../purchasing/internal';
import { hrError } from '../hr-common/errors';
import { cleanText, parseHrDate, requireText } from '../hr-common/internal';
import {
  getLoanOutstanding,
  getLoanOutstandings,
  getPersonOutstanding,
  roundAmount,
  syncLoanSettlement,
} from './loan-ledger';
import {
  addPayrollMonths,
  comparePayrollMonths,
  payrollMonthOf,
  requirePayrollMonth,
} from './payroll-months';
import { refreshPersonSalaryRows } from './salary-rows';

/*
 * Loans and salary advances given to employees, and write-offs of them.
 *
 * A loan belongs to the person, never to their job: a job change doesn't
 * touch it. HR requests a loan, someone with the approval permission
 * approves it, and HR disburses it when the money is paid out. From its
 * start month, each monthly salary deducts the installment (capped at what
 * is still owed) until the balance reaches zero and the loan is settled.
 * A salary advance is a loan repaid in one deduction.
 *
 * Writing off a balance is a request of its own that needs approval.
 *
 * Balances are never stored: they come from the ledger (loan-ledger.ts).
 */

interface UserRef {
  _id: string;
}

type LoanDoc = NonNullable<Awaited<ReturnType<typeof Loans.findOneAsync>>>;
type WriteOffDoc = NonNullable<Awaited<ReturnType<typeof LoanWriteOffs.findOneAsync>>>;

function requireAmount(value: unknown, what: string): number {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw hrError('BAD_USER_INPUT', `${what} must be more than zero.`);
  }
  return roundAmount(amount);
}

async function requireLoan(_id: string): Promise<LoanDoc> {
  const loan = await Loans.findOneAsync(_id);
  if (!loan) throw hrError('NOT_FOUND', 'That loan was not found.');
  return loan;
}

async function requireWriteOff(_id: string): Promise<WriteOffDoc> {
  const writeOff = await LoanWriteOffs.findOneAsync(_id);
  if (!writeOff) throw hrError('NOT_FOUND', 'That write-off was not found.');
  return writeOff;
}

async function requireCurrentEmployee(personId: string) {
  const person = await People.findOneAsync(personId);
  if (!person || person.deletedAt) {
    throw hrError('NOT_FOUND', 'That employee was not found.');
  }
  if (!person.isEmployee) {
    throw hrError(
      'BAD_USER_INPUT',
      'Loans can only be given to current employees.'
    );
  }
  return person;
}

async function logLoanChange(
  _id: string,
  operationType: string,
  user: UserRef,
  auditValues: Record<string, unknown>
) {
  await createAuditLog({
    entityId: _id,
    entityType: EntityType.HR_LOAN,
    operationType,
    operationBy: user._id,
    operationTime: new Date(),
    auditValues,
  });
}

async function logWriteOffChange(
  _id: string,
  operationType: string,
  user: UserRef,
  auditValues: Record<string, unknown>
) {
  await createAuditLog({
    entityId: _id,
    entityType: EntityType.HR_LOAN_WRITE_OFF,
    operationType,
    operationBy: user._id,
    operationTime: new Date(),
    auditValues,
  });
}

/** Updates a document only if nobody else changed it since it was read. */
async function updateVersioned(
  collection: typeof Loans | typeof LoanWriteOffs,
  _id: string,
  version: number,
  status: string,
  fields: Record<string, unknown>,
  user: UserRef,
  what: string
) {
  const changed = await (collection as typeof Loans).updateAsync(
    { _id: { $eq: _id }, version: { $eq: version }, status: { $eq: status } },
    {
      $set: { ...fields, updatedAt: new Date(), updatedBy: user._id },
      $inc: { version: 1 },
    }
  );
  if (!changed) {
    throw hrError(
      'CONFLICT',
      `${what} was changed by someone else. Reload and try again.`
    );
  }
}

// ---------------------------------------------------------------------------
// Requests
// ---------------------------------------------------------------------------

export interface LoanRequestValues {
  personId: string;
  loanType: string;
  amount: number;
  installmentAmount?: number | null;
  startMonth?: string | null;
  reason?: string | null;
}

function cleanLoanTerms(values: Omit<LoanRequestValues, 'personId'>) {
  if (!(LOAN_TYPES as string[]).includes(values.loanType)) {
    throw hrError('BAD_USER_INPUT', 'Please choose a loan or a salary advance.');
  }
  const amount = requireAmount(values.amount, 'The amount');
  // An advance is repaid in one deduction.
  const installmentAmount =
    values.loanType === LoanType.SALARY_ADVANCE
      ? amount
      : requireAmount(values.installmentAmount, 'The monthly installment');
  if (installmentAmount > amount) {
    throw hrError(
      'BAD_USER_INPUT',
      'The monthly installment cannot be more than the amount.'
    );
  }
  const startMonth = values.startMonth
    ? requirePayrollMonth(values.startMonth, 'first deduction month')
    : undefined;
  return {
    loanType: values.loanType,
    amount,
    installmentAmount,
    startMonth,
    reason: cleanText(values.reason),
  };
}

/**
 * Records a loan or salary advance request. A person may have several loans
 * at once; the UI warns with their outstanding total (getPersonLoanSummary).
 */
export async function requestLoan(values: LoanRequestValues, user: UserRef) {
  return runInTransaction(async () => {
    await requireCurrentEmployee(values.personId);
    const terms = cleanLoanTerms(values);
    const date = new Date();
    const doc = {
      personId: values.personId,
      ...terms,
      status: LoanStatus.REQUESTED,
    };
    const _id = await Loans.insertAsync({
      ...doc,
      version: 1,
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await logLoanChange(_id, OperationType.CREATE, user, doc);
    return Loans.findOneAsync(_id);
  });
}

/** Changes the terms of a request that hasn't been decided yet. */
export async function updateLoanRequest(
  _id: string,
  version: number,
  values: Omit<LoanRequestValues, 'personId'>,
  user: UserRef
) {
  return runInTransaction(async () => {
    const loan = await requireLoan(_id);
    if (loan.status !== LoanStatus.REQUESTED) {
      throw hrError('CONFLICT', 'Only a requested loan can be changed.');
    }
    const terms = cleanLoanTerms(values);
    const fields = { ...terms, reason: terms.reason ?? null, startMonth: terms.startMonth ?? null };
    await updateVersioned(Loans, _id, version, LoanStatus.REQUESTED, fields, user, 'This loan');
    await logLoanChange(_id, OperationType.UPDATE, user, fields);
    return Loans.findOneAsync(_id);
  });
}

async function moveLoan(
  _id: string,
  from: LoanStatusValue[],
  fields: Record<string, unknown>,
  user: UserRef
) {
  return runInTransaction(async () => {
    await requireLoan(_id);
    await moveStatus(Loans as never, _id, from, fields, user, 'This loan');
    await logLoanChange(_id, OperationType.UPDATE, user, fields);
    return Loans.findOneAsync(_id);
  });
}

export async function approveLoan(_id: string, user: UserRef) {
  return moveLoan(
    _id,
    [LoanStatus.REQUESTED],
    { status: LoanStatus.APPROVED, approvedAt: new Date(), approvedBy: user._id },
    user
  );
}

export async function rejectLoan(
  _id: string,
  rejectionReason: string | null | undefined,
  user: UserRef
) {
  return moveLoan(
    _id,
    [LoanStatus.REQUESTED],
    {
      status: LoanStatus.REJECTED,
      rejectedAt: new Date(),
      rejectedBy: user._id,
      rejectionReason: cleanText(rejectionReason) ?? null,
    },
    user
  );
}

/** Withdraws a request, or an approved loan that hasn't been paid out. */
export async function cancelLoan(_id: string, user: UserRef) {
  return moveLoan(
    _id,
    [LoanStatus.REQUESTED, LoanStatus.APPROVED],
    { status: LoanStatus.CANCELLED, cancelledAt: new Date(), cancelledBy: user._id },
    user
  );
}

// ---------------------------------------------------------------------------
// Disbursement and repayment
// ---------------------------------------------------------------------------

export interface DisburseLoanValues {
  disbursedOn: string | number | Date;
  startMonth?: string | null;
}

/**
 * Records that an approved loan was paid out. Deductions start in the given
 * month, else the request's, else the month after the payout.
 */
export async function disburseLoan(
  _id: string,
  values: DisburseLoanValues,
  user: UserRef
) {
  return runInTransaction(async () => {
    const loan = await requireLoan(_id);
    if (loan.status !== LoanStatus.APPROVED) {
      throw hrError('CONFLICT', 'Only an approved loan can be paid out.');
    }
    const disbursedOn = parseHrDate(values.disbursedOn ?? null);
    if (!disbursedOn) {
      throw hrError('BAD_USER_INPUT', 'Please enter the date it was paid out.');
    }
    const month = payrollMonthOf(disbursedOn);
    const startMonth = values.startMonth
      ? requirePayrollMonth(values.startMonth, 'first deduction month')
      : (loan.startMonth ?? addPayrollMonths(month, 1));
    if (comparePayrollMonths(startMonth, month) < 0) {
      throw hrError(
        'BAD_USER_INPUT',
        'Deductions cannot start before the month the loan was paid out.'
      );
    }
    const fields = {
      status: LoanStatus.ACTIVE,
      disbursedOn,
      disbursedBy: user._id,
      startMonth,
    };
    await moveStatus(Loans as never, _id, [LoanStatus.APPROVED], fields, user, 'This loan');
    await LoanTransactions.insertAsync({
      loanId: _id,
      personId: loan.personId,
      month,
      date: disbursedOn,
      amount: loan.amount,
      type: LoanTransactionType.DISBURSEMENT,
      source: LoanTransactionSource.MANUAL,
      createdAt: new Date(),
      createdBy: user._id,
    });
    await refreshPersonSalaryRows(loan.personId, month);
    await logLoanChange(_id, OperationType.UPDATE, user, fields);
    return Loans.findOneAsync(_id);
  });
}

export interface ManualRepaymentValues {
  amount: number;
  date: string | number | Date;
  remarks?: string | null;
}

/** Money paid back outside the salary, e.g. in cash. */
export async function recordManualRepayment(
  _id: string,
  values: ManualRepaymentValues,
  user: UserRef
) {
  return runInTransaction(async () => {
    const loan = await requireLoan(_id);
    if (loan.status !== LoanStatus.ACTIVE) {
      throw hrError('CONFLICT', 'Repayments can only be recorded on an active loan.');
    }
    const amount = requireAmount(values.amount, 'The amount');
    const outstanding = await getLoanOutstanding(_id);
    if (amount > outstanding) {
      throw hrError(
        'BAD_USER_INPUT',
        `Only ${outstanding} is still owed on this loan.`
      );
    }
    const date = parseHrDate(values.date ?? null) ?? new Date();
    const month = payrollMonthOf(date);
    const remarks = cleanText(values.remarks);
    await LoanTransactions.insertAsync({
      loanId: _id,
      personId: loan.personId,
      month,
      date,
      amount,
      type: LoanTransactionType.REPAYMENT,
      source: LoanTransactionSource.MANUAL,
      remarks,
      createdAt: new Date(),
      createdBy: user._id,
    });
    await syncLoanSettlement(_id, user);
    await refreshPersonSalaryRows(loan.personId, month);
    await logLoanChange(_id, OperationType.UPDATE, user, {
      manualRepayment: amount,
      date,
      remarks,
    });
    return Loans.findOneAsync(_id);
  });
}

export interface RescheduleLoanValues {
  installmentAmount: number;
  startMonth: string;
}

/**
 * Changes an active loan's installment or the month deductions (re)start
 * in; moving the start month later pauses the deductions.
 */
export async function rescheduleLoan(
  _id: string,
  version: number,
  values: RescheduleLoanValues,
  user: UserRef
) {
  return runInTransaction(async () => {
    const loan = await requireLoan(_id);
    if (loan.status !== LoanStatus.ACTIVE) {
      throw hrError('CONFLICT', 'Only an active loan can be rescheduled.');
    }
    const fields = {
      installmentAmount: requireAmount(values.installmentAmount, 'The monthly installment'),
      startMonth: requirePayrollMonth(values.startMonth, 'first deduction month'),
    };
    await updateVersioned(Loans, _id, version, LoanStatus.ACTIVE, fields, user, 'This loan');
    await logLoanChange(_id, OperationType.UPDATE, user, fields);
    return Loans.findOneAsync(_id);
  });
}

// ---------------------------------------------------------------------------
// Write-offs
// ---------------------------------------------------------------------------

export interface LoanWriteOffValues {
  amount: number;
  reason: string;
}

async function requireWriteOffAmount(loanId: string, value: unknown) {
  const amount = requireAmount(value, 'The amount to write off');
  const outstanding = await getLoanOutstanding(loanId);
  if (amount > outstanding) {
    throw hrError(
      'BAD_USER_INPUT',
      `Only ${outstanding} is still owed on this loan, so no more than that can be written off.`
    );
  }
  return amount;
}

/** Asks to write off some or all of an active loan's balance. */
export async function requestLoanWriteOff(
  loanId: string,
  values: LoanWriteOffValues,
  user: UserRef
) {
  return runInTransaction(async () => {
    const loan = await requireLoan(loanId);
    if (loan.status !== LoanStatus.ACTIVE) {
      throw hrError('CONFLICT', 'Only an active loan can be written off.');
    }
    const pending = await LoanWriteOffs.findOneAsync({
      loanId,
      status: LoanWriteOffStatus.REQUESTED,
    });
    if (pending) {
      throw hrError(
        'CONFLICT',
        'This loan already has a write-off waiting for approval.'
      );
    }
    const doc = {
      loanId,
      personId: loan.personId,
      amount: await requireWriteOffAmount(loanId, values.amount),
      reason: requireText(values.reason, 'The reason', 2000),
      status: LoanWriteOffStatus.REQUESTED,
    };
    const date = new Date();
    const _id = await LoanWriteOffs.insertAsync({
      ...doc,
      version: 1,
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await logWriteOffChange(_id, OperationType.CREATE, user, doc);
    return LoanWriteOffs.findOneAsync(_id);
  });
}

export async function updateLoanWriteOff(
  _id: string,
  version: number,
  values: LoanWriteOffValues,
  user: UserRef
) {
  return runInTransaction(async () => {
    const writeOff = await requireWriteOff(_id);
    if (writeOff.status !== LoanWriteOffStatus.REQUESTED) {
      throw hrError('CONFLICT', 'Only a requested write-off can be changed.');
    }
    const fields = {
      amount: await requireWriteOffAmount(writeOff.loanId, values.amount),
      reason: requireText(values.reason, 'The reason', 2000),
    };
    await updateVersioned(
      LoanWriteOffs,
      _id,
      version,
      LoanWriteOffStatus.REQUESTED,
      fields,
      user,
      'This write-off'
    );
    await logWriteOffChange(_id, OperationType.UPDATE, user, fields);
    return LoanWriteOffs.findOneAsync(_id);
  });
}

/**
 * Approves a write-off. Salary deductions may have lowered the balance since
 * it was requested; if it is now less than the write-off, HR must change
 * the request first. Writing off everything owed closes the loan.
 */
export async function approveLoanWriteOff(_id: string, user: UserRef) {
  return runInTransaction(async () => {
    const writeOff = await requireWriteOff(_id);
    if (writeOff.status !== LoanWriteOffStatus.REQUESTED) {
      throw hrError('CONFLICT', 'Only a requested write-off can be approved.');
    }
    const loan = await requireLoan(writeOff.loanId);
    if (loan.status !== LoanStatus.ACTIVE) {
      throw hrError('CONFLICT', 'The loan is no longer active.');
    }
    const outstanding = await getLoanOutstanding(loan._id);
    if (writeOff.amount > outstanding) {
      throw hrError(
        'BAD_USER_INPUT',
        `Only ${outstanding} is now owed on this loan. Change the write-off amount before approving it.`
      );
    }
    const date = new Date();
    const fields = {
      status: LoanWriteOffStatus.APPROVED,
      approvedAt: date,
      approvedBy: user._id,
    };
    await moveStatus(
      LoanWriteOffs as never,
      _id,
      [LoanWriteOffStatus.REQUESTED],
      fields,
      user,
      'This write-off'
    );
    const month = payrollMonthOf(date);
    await LoanTransactions.insertAsync({
      loanId: loan._id,
      personId: loan.personId,
      month,
      date,
      amount: writeOff.amount,
      type: LoanTransactionType.WRITE_OFF,
      source: LoanTransactionSource.MANUAL,
      writeOffId: _id,
      remarks: writeOff.reason,
      createdAt: date,
      createdBy: user._id,
    });
    if (roundAmount(outstanding - writeOff.amount) <= 0) {
      const loanFields = {
        status: LoanStatus.WRITTEN_OFF,
        writtenOffAt: date,
        writtenOffBy: user._id,
      };
      await moveStatus(Loans as never, loan._id, [LoanStatus.ACTIVE], loanFields, user, 'This loan');
      await logLoanChange(loan._id, OperationType.UPDATE, user, loanFields);
    } else {
      await logLoanChange(loan._id, OperationType.UPDATE, user, {
        writtenOff: writeOff.amount,
      });
    }
    await refreshPersonSalaryRows(loan.personId, month);
    await logWriteOffChange(_id, OperationType.UPDATE, user, fields);
    return LoanWriteOffs.findOneAsync(_id);
  });
}

async function moveWriteOff(
  _id: string,
  from: LoanWriteOffStatusValue[],
  fields: Record<string, unknown>,
  user: UserRef
) {
  return runInTransaction(async () => {
    await requireWriteOff(_id);
    await moveStatus(LoanWriteOffs as never, _id, from, fields, user, 'This write-off');
    await logWriteOffChange(_id, OperationType.UPDATE, user, fields);
    return LoanWriteOffs.findOneAsync(_id);
  });
}

export async function rejectLoanWriteOff(
  _id: string,
  rejectionReason: string | null | undefined,
  user: UserRef
) {
  return moveWriteOff(
    _id,
    [LoanWriteOffStatus.REQUESTED],
    {
      status: LoanWriteOffStatus.REJECTED,
      rejectedAt: new Date(),
      rejectedBy: user._id,
      rejectionReason: cleanText(rejectionReason) ?? null,
    },
    user
  );
}

export async function cancelLoanWriteOff(_id: string, user: UserRef) {
  return moveWriteOff(
    _id,
    [LoanWriteOffStatus.REQUESTED],
    {
      status: LoanWriteOffStatus.CANCELLED,
      cancelledAt: new Date(),
      cancelledBy: user._id,
    },
    user
  );
}

// ---------------------------------------------------------------------------
// Reads
// ---------------------------------------------------------------------------

/** What a person owes in total, and how many loans are still running. */
export async function getPersonLoanSummary(personId: string) {
  const [outstanding, activeLoans] = await Promise.all([
    getPersonOutstanding(personId),
    Loans.find({ personId, status: LoanStatus.ACTIVE }).countAsync(),
  ]);
  return { personId, outstanding, activeLoans };
}

export { getLoanOutstanding, getLoanOutstandings };

const pageOf = (pageIndex?: string | number | null, pageSize?: string | number | null) => {
  const index = Math.max(0, Number(pageIndex ?? 0) || 0);
  const size = Math.min(200, Math.max(1, Number(pageSize ?? 20) || 20));
  return { skip: index * size, limit: size };
};

export interface LoanFilter {
  personId?: string | null;
  loanType?: string | null;
  statuses?: string[] | null;
  pageIndex?: string | number | null;
  pageSize?: string | number | null;
}

/** Loans, newest first, with paging. */
export async function searchLoans(filter: LoanFilter = {}) {
  const selector: Record<string, unknown> = {};
  if (filter.personId) selector.personId = filter.personId;
  if (filter.loanType) selector.loanType = filter.loanType;
  if (filter.statuses?.length) selector.status = { $in: filter.statuses };
  const [data, totalResults] = await Promise.all([
    Loans.find(selector, {
      sort: { createdAt: -1 },
      ...pageOf(filter.pageIndex, filter.pageSize),
    }).fetchAsync(),
    Loans.find(selector).countAsync(),
  ]);
  return { data, totalResults };
}

export interface LoanWriteOffFilter {
  personId?: string | null;
  statuses?: string[] | null;
  fromDate?: string | number | Date | null;
  toDate?: string | number | Date | null;
  pageIndex?: string | number | null;
  pageSize?: string | number | null;
}

/** Write-offs, newest first, with paging. Dates filter on the request date. */
export async function searchLoanWriteOffs(filter: LoanWriteOffFilter = {}) {
  const selector: Record<string, unknown> = {};
  if (filter.personId) selector.personId = filter.personId;
  if (filter.statuses?.length) selector.status = { $in: filter.statuses };
  const from = parseHrDate(filter.fromDate ?? null);
  const to = parseHrDate(filter.toDate ?? null);
  if (from || to) {
    selector.createdAt = {
      ...(from ? { $gte: from } : {}),
      ...(to ? { $lte: to } : {}),
    };
  }
  const [data, totalResults] = await Promise.all([
    LoanWriteOffs.find(selector, {
      sort: { createdAt: -1 },
      ...pageOf(filter.pageIndex, filter.pageSize),
    }).fetchAsync(),
    LoanWriteOffs.find(selector).countAsync(),
  ]);
  return { data, totalResults };
}
