import {
  LoanStatus,
  LoanTransactionSource,
  LoanTransactionType,
} from 'meteor/idreesia-common/constants/hr/payments';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import {
  Loans,
  LoanTransactions,
  Salaries,
} from 'meteor/idreesia-common/server/collections/hr';
import type { ProgressReporter } from 'meteor/idreesia-common/server/business-logic/jobs/report-progress';

import { attachBonusesToSalary } from './bonuses';
import { getLoanOutstandings, syncLoanSettlement } from './loan-ledger';
import { findPeopleEmployedInMonth } from './payroll-people';
import { comparePayrollMonths } from './payroll-months';
import { refreshSalaryRow } from './salary-rows';

/*
 * Creates the month's salary rows: one per person (never per job; the job is
 * a snapshot), for everyone employed in the month who has a job. The salary
 * and rashan madad carry over from the person's previous row; loan
 * deductions come from their active loans; with-salary bonuses due in the
 * month are added. Existing rows are never touched.
 */

interface UserRef {
  _id: string;
}

/** This month's deduction for each of a person's running loans. */
export async function getDueLoanDeductions(personId: string, month: string) {
  const loans = await Loans.find({ personId, status: LoanStatus.ACTIVE }).fetchAsync();
  const due = loans.filter(
    loan => loan.startMonth && comparePayrollMonths(loan.startMonth, month) <= 0
  );
  const outstanding = await getLoanOutstandings(due.map(loan => loan._id));
  return due
    .sort((a, b) => new Date(a.disbursedOn ?? 0).getTime() - new Date(b.disbursedOn ?? 0).getTime())
    .map(loan => ({
      loanId: loan._id,
      amount: Math.min(loan.installmentAmount, outstanding.get(loan._id) ?? 0),
    }))
    .filter(line => line.amount > 0);
}

/** Records a salary row's loan deductions as repayments in the ledger. */
export async function postSalaryLoanDeductions(
  salaryId: string,
  personId: string,
  month: string,
  loanDeductions: { loanId: string; amount: number }[],
  user: UserRef
) {
  const date = new Date();
  for (const line of loanDeductions) {
    await LoanTransactions.insertAsync({
      loanId: line.loanId,
      personId,
      month,
      date,
      amount: line.amount,
      type: LoanTransactionType.REPAYMENT,
      source: LoanTransactionSource.SALARY,
      salaryId,
      createdAt: date,
      createdBy: user._id,
    });
    await syncLoanSettlement(line.loanId, user);
  }
}

async function createPersonSalary(
  personId: string,
  jobId: string,
  month: string,
  previousMonth: string,
  user: UserRef
) {
  return runInTransaction(async () => {
    if (await Salaries.findOneAsync({ karkunId: personId, month })) return false;
    const previous = await Salaries.findOneAsync(
      { karkunId: personId, month: previousMonth },
      { sort: { updatedAt: -1, createdAt: -1 } }
    );
    const loanDeductions = await getDueLoanDeductions(personId, month);
    const date = new Date();
    const salaryId = await Salaries.insertAsync({
      karkunId: personId,
      jobId,
      month,
      salary: previous?.salary ?? 0,
      rashanMadad: previous?.rashanMadad ?? 0,
      arrears: 0,
      otherDeduction: 0,
      loanDeductions,
      createdAt: date,
      createdBy: user._id,
    });
    await postSalaryLoanDeductions(salaryId, personId, month, loanDeductions, user);
    await attachBonusesToSalary(salaryId, user);
    await refreshSalaryRow(salaryId);
    return true;
  });
}

export async function createMonthlySalaries(
  formattedCurrentMonth: string,
  formattedPreviousMonth: string,
  user: UserRef,
  reportProgress?: ProgressReporter
) {
  const people = await findPeopleEmployedInMonth(formattedCurrentMonth, {
    requireJob: true,
  });
  let counter = 0;
  let processed = 0;
  // One transaction per person: each row stands alone.
  for (const person of people) {
    processed++;
    await reportProgress?.(processed / people.length);
    const created = await createPersonSalary(
      person._id,
      person.employeeData!.jobId!,
      formattedCurrentMonth,
      formattedPreviousMonth,
      user
    );
    if (created) counter++;
  }
  return counter;
}
