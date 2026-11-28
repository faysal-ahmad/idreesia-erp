import keyBy from 'lodash/keyBy';
import DataLoader from 'dataloader';
import {
  BonusRuns,
  BonusTypes,
  Loans,
} from 'meteor/idreesia-common/server/collections/hr';
import { getLoanOutstandings } from 'meteor/idreesia-common/server/business-logic/hr-employees/loan-ledger';
import { getBonusRunTotals } from 'meteor/idreesia-common/server/business-logic/hr-employees/bonuses';

type LoaderRecord = Record<string, unknown>;

async function byIds(
  collection: typeof Loans | typeof BonusTypes | typeof BonusRuns,
  ids: readonly string[]
) {
  const docs = await (collection as typeof Loans)
    .find({ _id: { $in: [...ids] } })
    .fetchAsync();
  const map = keyBy(docs, '_id') as unknown as Record<string, LoaderRecord>;
  return ids.map(id => map[id]);
}

export const loansDataLoader = () =>
  new DataLoader<string, LoaderRecord | undefined>(ids => byIds(Loans, ids));

export const bonusTypesDataLoader = () =>
  new DataLoader<string, LoaderRecord | undefined>(ids => byIds(BonusTypes, ids));

export const bonusRunsDataLoader = () =>
  new DataLoader<string, LoaderRecord | undefined>(ids => byIds(BonusRuns, ids));

/** What is still owed on each loan. */
export const loanOutstandingsDataLoader = () =>
  new DataLoader<string, number>(async ids => {
    const outstandings = await getLoanOutstandings([...ids]);
    return ids.map(id => outstandings.get(id) ?? 0);
  });

/** The number of people and the total of each bonus run. */
export const bonusRunTotalsDataLoader = () =>
  new DataLoader<string, { employees: number; total: number }>(async ids => {
    const totals = await getBonusRunTotals([...ids]);
    return ids.map(id => totals.get(id) ?? { employees: 0, total: 0 });
  });
