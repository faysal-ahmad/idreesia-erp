import { useQuery } from '@apollo/client/react';

import { formatAmount } from '../common/payments/payments-display';
import { ALL_BENEFIT_TYPES } from './gql';

export interface BenefitTypeInfo {
  _id: string;
  name: string;
  payment: string;
  isActive: boolean;
}

export interface BenefitLineValue {
  benefitTypeId?: string | null;
  amount?: number | null;
}

/** The benefit types, for naming benefit lines and choosing benefits. */
export function useBenefitTypes(skip = false) {
  const { data, loading } = useQuery(ALL_BENEFIT_TYPES, { skip });
  const benefitTypes = (data?.allBenefitTypes ?? []).filter(
    (type): type is NonNullable<typeof type> & BenefitTypeInfo => !!type?._id
  );
  const nameOf = (benefitTypeId?: string | null) =>
    benefitTypes.find(type => type._id === benefitTypeId)?.name ?? 'Benefit';
  return { benefitTypes, loading, nameOf };
}

/** A benefit's amount in a list of lines (0 if not given). */
export const benefitAmount = (
  lines: readonly (BenefitLineValue | null | undefined)[] | null | undefined,
  benefitTypeId: string
) => lines?.find(line => line?.benefitTypeId === benefitTypeId)?.amount ?? 0;

/** "Rashan Madad 3,000 · Conveyance 2,000", or "None". */
export const describeBenefits = (
  lines: readonly (BenefitLineValue | null | undefined)[] | null | undefined,
  nameOf: (benefitTypeId?: string | null) => string
) => {
  const given = (lines ?? []).filter(line => (line?.amount ?? 0) > 0);
  return given.length
    ? given.map(line => `${nameOf(line?.benefitTypeId)} ${formatAmount(line?.amount)}`).join(' · ')
    : 'None';
};

/** Benefit amounts keyed by type id (for forms) back to lines. */
export const toBenefitLines = (amounts: Record<string, number | null | undefined> | undefined) =>
  Object.entries(amounts ?? {})
    .filter(([, amount]) => (amount ?? 0) > 0)
    .map(([benefitTypeId, amount]) => ({ benefitTypeId, amount: Number(amount) }));

export const toBenefitAmounts = (
  lines: readonly (BenefitLineValue | null | undefined)[] | null | undefined
) =>
  Object.fromEntries(
    (lines ?? [])
      .filter(line => !!line?.benefitTypeId)
      .map(line => [line!.benefitTypeId as string, line!.amount ?? 0])
  );
