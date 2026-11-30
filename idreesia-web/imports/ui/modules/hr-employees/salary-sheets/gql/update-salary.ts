import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  UpdateSalaryMutation,
  UpdateSalaryMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const UPDATE_SALARY: TypedDocumentNode<
  UpdateSalaryMutation,
  UpdateSalaryMutationVariables
> = gql`
  mutation updateSalary(
    $_id: String!
    $salary: Int
    $otherDeduction: Int
    $arrears: Int
    $benefits: [BenefitLineInput]
    $loanDeductions: [SalaryLoanDeductionInput]
  ) {
    updateSalary(
      _id: $_id
      salary: $salary
      otherDeduction: $otherDeduction
      arrears: $arrears
      benefits: $benefits
      loanDeductions: $loanDeductions
    ) {
      _id
      karkunId
      jobId
      month
      salary
      openingLoan
      loanDeduction
      newLoan
      closingLoan
      otherDeduction
      arrears
      netPayment
      benefits {
        benefitTypeId
        amount
      }
      loanDeductions {
        loanId
        amount
      }
      bonuses {
        bonusId
        runId
        name
        amount
      }
    }
  }
`;

export default UPDATE_SALARY;
