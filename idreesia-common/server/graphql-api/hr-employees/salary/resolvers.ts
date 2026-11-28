import { addMonths, format, startOfMonth } from 'date-fns';

import { People } from 'meteor/idreesia-common/server/collections/common';
import { Loans, Salaries } from 'meteor/idreesia-common/server/collections/hr';
import { Formats } from 'meteor/idreesia-common/constants';
import { createMonthlySalaries } from 'meteor/idreesia-common/server/business-logic/hr-employees/create-monthly-salaries';
import {
  deleteAllSalaries,
  deleteSalaries,
  updateSalary,
} from 'meteor/idreesia-common/server/business-logic/hr-employees/salaries';
import { LoanStatus } from 'meteor/idreesia-common/constants/hr/payments';
import { parseDate } from 'meteor/idreesia-common/utilities/date-fns';
import { getPagedSalariesByKarkun } from 'meteor/idreesia-common/server/business-logic/hr-employees/salary-search';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  SalaryType: {
    karkun: async (salaryType, args, { loaders }) =>
      salaryType.karkunId ? loaders.common.people.load(salaryType.karkunId) : null,
    job: async (salaryType, args, { loaders }) =>
      salaryType.jobId ? loaders.hr.jobs.load(salaryType.jobId) : null,
    approver: async salaryType => {
      if (!salaryType.approvedBy) return null;
      return People.findOneAsync({
        _id: { $eq: salaryType.approvedBy },
      });
    },
    deductibleLoans: async salaryType =>
      Loans.find(
        {
          personId: salaryType.karkunId,
          $or: [
            { status: LoanStatus.ACTIVE },
            {
              _id: {
                $in: (salaryType.loanDeductions ?? []).map(
                  (line: { loanId: string }) => line.loanId
                ),
              },
            },
          ],
        },
        { sort: { disbursedOn: 1 } }
      ).fetchAsync(),
  },

  Query: {
    salariesByMonth: async (obj, { month, jobId }) => {
      const formattedMonth = format(
        startOfMonth(parseDate(month, Formats.DATE_FORMAT)),
        'MM-yyyy'
      );

      if (jobId) {
        return Salaries.find({
          month: formattedMonth,
          jobId,
        }).fetchAsync();
      }

      return Salaries.find({
        month: formattedMonth,
      }).fetchAsync();
    },

    salariesByIds: async (obj, { ids }) => {
      const idsArray = ids.split(',');
      return Salaries.find({
        _id: { $in: idsArray },
      }).fetchAsync();
    },

    pagedSalariesByKarkun: async (obj, { queryString }) =>
      getPagedSalariesByKarkun(queryString),
  },

  Mutation: {
    createSalaries: async (obj, { month }, { user }) => {
      const currentMonth = startOfMonth(parseDate(month, Formats.DATE_FORMAT));
      const formattedCurrentMonth = format(currentMonth, 'MM-yyyy');

      const formattedPreviousMonth = format(addMonths(currentMonth, -1), 'MM-yyyy');

      return await createMonthlySalaries(
        formattedCurrentMonth,
        formattedPreviousMonth,
        user
      );
    },

    updateSalary: async (obj, { _id, ...values }, { user }) =>
      updateSalary(_id, values, user),

    deleteSalaries: async (obj, { month, ids }, { user }) =>
      deleteSalaries(
        format(startOfMonth(parseDate(month, Formats.DATE_FORMAT)), 'MM-yyyy'),
        ids,
        user
      ),

    deleteAllSalaries: async (obj, { month }, { user }) =>
      deleteAllSalaries(
        format(startOfMonth(parseDate(month, Formats.DATE_FORMAT)), 'MM-yyyy'),
        user
      ),
  },
};

export default resolvers;
