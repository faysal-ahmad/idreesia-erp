import {
  Loans,
  LoanTransactions,
  LoanWriteOffs,
} from 'meteor/idreesia-common/server/collections/hr';
import {
  approveLoan,
  approveLoanWriteOff,
  cancelLoan,
  cancelLoanWriteOff,
  disburseLoan,
  getPersonLoanSummary,
  recordManualRepayment,
  rejectLoan,
  rejectLoanWriteOff,
  requestLoan,
  requestLoanWriteOff,
  rescheduleLoan,
  searchLoans,
  searchLoanWriteOffs,
  updateLoanRequest,
  updateLoanWriteOff,
} from 'meteor/idreesia-common/server/business-logic/hr-employees/loans';
import { searchHrCurrentEmployees } from 'meteor/idreesia-common/server/business-logic/hr-common/picker-karkuns';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const loadPerson = (personId: string | undefined, loaders: any) =>
  personId ? loaders.common.people.load(personId) : null;

const resolvers: ResolverMap = {
  HrLoanType: {
    person: async (loan, args, { loaders }) => loadPerson(loan.personId, loaders),
    outstanding: async (loan, args, { loaders }) =>
      loaders.hr.loanOutstandings.load(loan._id),
    transactions: async loan =>
      LoanTransactions.find(
        { loanId: loan._id },
        { sort: { date: 1, createdAt: 1 } }
      ).fetchAsync(),
    writeOffs: async loan =>
      LoanWriteOffs.find({ loanId: loan._id }, { sort: { createdAt: -1 } }).fetchAsync(),
  },

  HrLoanWriteOffType: {
    loan: async (writeOff, args, { loaders }) => loaders.hr.loans.load(writeOff.loanId),
    person: async (writeOff, args, { loaders }) => loadPerson(writeOff.personId, loaders),
  },

  Query: {
    pagedHrLoans: async (obj, filter) => searchLoans(filter),
    hrLoanById: async (obj, { _id }) => Loans.findOneAsync(_id),
    hrLoansByPersonId: async (obj, { personId }) =>
      Loans.find({ personId }, { sort: { disbursedOn: -1, createdAt: -1 } }).fetchAsync(),
    hrPersonLoanSummary: async (obj, { personId }) => getPersonLoanSummary(personId),

    pagedHrLoanWriteOffs: async (obj, filter) => searchLoanWriteOffs(filter),
    hrLoanWriteOffById: async (obj, { _id }) => LoanWriteOffs.findOneAsync(_id),

    pagedHrLoanEmployees: async (obj, args) => searchHrCurrentEmployees(args),
  },

  Mutation: {
    requestHrLoan: async (obj, values, { user }) => requestLoan(values, user),
    updateHrLoanRequest: async (obj, { _id, version, ...values }, { user }) =>
      updateLoanRequest(_id, version, values, user),
    cancelHrLoan: async (obj, { _id }, { user }) => cancelLoan(_id, user),
    approveHrLoan: async (obj, { _id }, { user }) => approveLoan(_id, user),
    rejectHrLoan: async (obj, { _id, rejectionReason }, { user }) =>
      rejectLoan(_id, rejectionReason, user),
    disburseHrLoan: async (obj, { _id, ...values }, { user }) =>
      disburseLoan(_id, values, user),
    recordHrLoanRepayment: async (obj, { _id, ...values }, { user }) =>
      recordManualRepayment(_id, values, user),
    rescheduleHrLoan: async (obj, { _id, version, ...values }, { user }) =>
      rescheduleLoan(_id, version, values, user),

    requestHrLoanWriteOff: async (obj, { loanId, ...values }, { user }) =>
      requestLoanWriteOff(loanId, values, user),
    updateHrLoanWriteOff: async (obj, { _id, version, ...values }, { user }) =>
      updateLoanWriteOff(_id, version, values, user),
    cancelHrLoanWriteOff: async (obj, { _id }, { user }) => cancelLoanWriteOff(_id, user),
    approveHrLoanWriteOff: async (obj, { _id }, { user }) => approveLoanWriteOff(_id, user),
    rejectHrLoanWriteOff: async (obj, { _id, rejectionReason }, { user }) =>
      rejectLoanWriteOff(_id, rejectionReason, user),
  },
};

export default resolvers;
