import {
  LoanStatus,
  LoanTransactionType,
} from 'meteor/idreesia-common/constants/hr/payments';
import {
  Loans,
  LoanTransactions,
} from 'meteor/idreesia-common/server/collections/hr';

import { payrollMonthIndex } from './payroll-months';

/*
 * Loan balances. Nothing is stored: a loan's outstanding amount is the sum of
 * its ledger entries in hr-loan-transactions.
 */

export interface LedgerEntry {
  loanId: string;
  month: string;
  amount: number;
  type: string;
}

/** What an entry does to the balance: + for money lent, - for money back. */
export function signedLedgerAmount(entry: Pick<LedgerEntry, 'amount' | 'type'>) {
  switch (entry.type) {
    case LoanTransactionType.DISBURSEMENT:
      return entry.amount;
    case LoanTransactionType.ADJUSTMENT:
      return entry.amount;
    default:
      return -entry.amount;
  }
}

// Amounts are rupees; this keeps sums of fractions from leaving 0.0000001.
export const roundAmount = (value: number) => Math.round(value * 100) / 100;

export function sumLedger(entries: Pick<LedgerEntry, 'amount' | 'type'>[]) {
  return roundAmount(
    entries.reduce((total, entry) => total + signedLedgerAmount(entry), 0)
  );
}

export async function getLoanOutstanding(loanId: string) {
  const entries = await LoanTransactions.find({ loanId }).fetchAsync();
  return sumLedger(entries as LedgerEntry[]);
}

/** Outstanding amounts of several loans, by loan id. */
export async function getLoanOutstandings(loanIds: string[]) {
  const result = new Map<string, number>(loanIds.map(id => [id, 0]));
  if (!loanIds.length) return result;
  const entries = (await LoanTransactions.find({
    loanId: { $in: loanIds },
  }).fetchAsync()) as LedgerEntry[];
  for (const entry of entries) {
    result.set(
      entry.loanId,
      roundAmount((result.get(entry.loanId) ?? 0) + signedLedgerAmount(entry))
    );
  }
  return result;
}

/**
 * A person's total loan balance around a salary month, as the salary row
 * shows it: what they owed before the month, what was lent in it, and what
 * they owe at its end.
 */
export async function getPersonLoanSnapshot(personId: string, month: string) {
  const index = payrollMonthIndex(month);
  const entries = (await LoanTransactions.find({
    personId,
  }).fetchAsync()) as LedgerEntry[];
  const before = entries.filter(entry => payrollMonthIndex(entry.month) < index);
  const during = entries.filter(entry => payrollMonthIndex(entry.month) === index);
  const openingLoan = sumLedger(before);
  const newLoan = roundAmount(
    during
      .filter(entry => entry.type === LoanTransactionType.DISBURSEMENT)
      .reduce((total, entry) => total + entry.amount, 0)
  );
  const closingLoan = roundAmount(openingLoan + sumLedger(during));
  return { openingLoan, newLoan, closingLoan };
}

/** The total a person owes on all their loans. */
export async function getPersonOutstanding(personId: string) {
  const entries = (await LoanTransactions.find({
    personId,
  }).fetchAsync()) as LedgerEntry[];
  return sumLedger(entries);
}

/**
 * Settles an active loan whose balance has reached zero, or reopens a
 * settled one that owes again (e.g. after a salary row was deleted).
 */
export async function syncLoanSettlement(loanId: string, user: { _id: string }) {
  const loan = await Loans.findOneAsync(loanId);
  if (!loan) return;
  const outstanding = await getLoanOutstanding(loanId);
  const date = new Date();
  if (loan.status === LoanStatus.ACTIVE && outstanding <= 0) {
    await Loans.updateAsync(
      { _id: loanId, status: LoanStatus.ACTIVE },
      {
        $set: {
          status: LoanStatus.SETTLED,
          settledOn: date,
          updatedAt: date,
          updatedBy: user._id,
        },
        $inc: { version: 1 },
      }
    );
  } else if (loan.status === LoanStatus.SETTLED && outstanding > 0) {
    await Loans.updateAsync(
      { _id: loanId, status: LoanStatus.SETTLED },
      {
        $set: { status: LoanStatus.ACTIVE, updatedAt: date, updatedBy: user._id },
        $unset: { settledOn: '' },
        $inc: { version: 1 },
      }
    );
  }
}
