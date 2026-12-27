/* eslint-disable no-param-reassign -- the working copies of the stock items carry their level forward day by day */
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { People } from 'meteor/idreesia-common/server/collections/common';
import { Users } from 'meteor/idreesia-common/server/collections/admin';
import {
  IssuanceForms,
  ItemCategories,
  Locations,
  PhysicalStores,
  PurchaseForms,
  StockAdjustments,
  StockItems,
  Vendors,
} from 'meteor/idreesia-common/server/collections/inventory';

import {
  addCalendarDays,
  assertRange,
  assertSampleDataAllowed,
  calendarDates,
  createSampleRandom,
  daysBetween,
  docId,
  karachiTime,
  roundQuantity,
  sampleDataError,
  SampleDataSummary,
  todayInKarachi,
  withoutUndefined,
  type SampleDataResult,
  type SampleDataUser,
  type TransactionalRangeInput,
} from './common';
import {
  ADJUSTMENT_IN_REASONS,
  ADJUSTMENT_OUT_REASONS,
  CATEGORY_LOCATIONS,
  CATEGORY_VENDOR,
  ITEM_PROFILES,
} from './stores-data';

/*
 * Stores transactional data: a store's forms over a date range.
 *
 *   - Purchase forms every few days, for what is running low plus a few more
 *     items; now and then something goes back to the vendor.
 *   - Issuance forms on most days; utensils and crockery lent out sometimes
 *     come back.
 *   - Stock adjustments in and out now and then.
 *
 * Forms older than 10 days are approved, newer ones wait for approval. Each
 * item's current stock level moves with the forms, as the module's own
 * recalculation would leave it, and never goes below zero. When the range
 * ends in the last few days, a big issuance on its last day leaves a few
 * items below their minimum and two out of stock.
 */

export const STORES_TRANSACTIONAL_OPTIONS = [
  'PURCHASE_FORMS',
  'ISSUANCE_FORMS',
  'STOCK_ADJUSTMENTS',
] as const;
export type StoresTransactionalOption = (typeof STORES_TRANSACTIONAL_OPTIONS)[number];

export interface StoresTransactionalInput
  extends TransactionalRangeInput<StoresTransactionalOption> {
  physicalStoreId: string;
}

/** Forms older than this are approved; newer ones wait for approval. */
const APPROVED_AFTER_DAYS = 10;

interface WorkingItem {
  _id: string;
  name: string;
  category: string;
  level: number;
  startLevel: number;
  price: number;
  min: number;
  issueMax: number;
  buyQuantity: number;
  fractional: boolean;
}

async function loadPeople(user: SampleDataUser) {
  // The people other stores name on their forms, then the users' own, then karkuns.
  const candidates = new Set<string>();
  const recent = (await IssuanceForms.rawCollection()
    .find({}, { projection: { issuedBy: 1, issuedTo: 1 } })
    .sort({ createdAt: -1 })
    .limit(300)
    .toArray()) as Array<{ issuedBy?: string; issuedTo?: string }>;
  recent.forEach(f => [f.issuedTo, f.issuedBy].forEach(id => id && candidates.add(id)));
  const users = (await Users.rawCollection()
    .find({ locked: { $ne: true } }, { projection: { personId: 1 } })
    .sort({ lastActiveAt: -1 })
    .limit(10)
    .toArray()) as Array<{ _id: string; personId?: string }>;
  users.forEach(u => u.personId && candidates.add(u.personId));

  let people = (await People.rawCollection()
    .find({ _id: { $in: [...candidates] }, deletedAt: { $exists: false } }, { projection: { _id: 1 } })
    .limit(12)
    .toArray()) as Array<{ _id: string }>;
  if (people.length < 4) {
    people = people.concat(
      (await People.rawCollection()
        .find(
          { _id: { $nin: people.map(p => p._id) }, isKarkun: true, deletedAt: { $exists: false } },
          { projection: { _id: 1 } }
        )
        .limit(8 - people.length)
        .toArray()) as Array<{ _id: string }>
    );
  }
  const approverIds = users.map(u => u._id).filter(id => id !== user._id);
  return { people: people.map(p => p._id), approver: approverIds[0] ?? user._id };
}

export async function addStoresTransactionalData(
  input: StoresTransactionalInput,
  user: SampleDataUser,
  options: { seed?: number; today?: string } = {}
): Promise<SampleDataResult> {
  assertSampleDataAllowed();
  const today = options.today ?? todayInKarachi();
  assertRange(input.fromDate, input.toDate, today);
  const include = new Set(input.include);
  const summary = new SampleDataSummary();
  const rnd = createSampleRandom(options.seed);

  const store = (await PhysicalStores.findOneAsync({ _id: { $eq: input.physicalStoreId } })) as
    | { _id: string; name: string }
    | undefined;
  if (!store) throw sampleDataError('BAD_USER_INPUT', 'Choose a store.');
  const physicalStoreId = store._id;

  const stockDocs = (await StockItems.rawCollection()
    .find({ physicalStoreId }, { projection: { name: 1, categoryId: 1, unitOfMeasurement: 1, currentStockLevel: 1, minStockLevel: 1 } })
    .toArray()) as unknown as Array<{
    _id: string;
    name: string;
    categoryId?: string;
    unitOfMeasurement?: string;
    currentStockLevel?: number;
    minStockLevel?: number;
  }>;
  if (stockDocs.length === 0) {
    summary.message(`"${store.name}" has no stock items. Generate Stores base data first.`);
    return summary.result();
  }

  const { people, approver } = await loadPeople(user);
  if (people.length === 0) {
    summary.message('No people found to name on the forms. Generate HR - Karkuns base data first.');
    return summary.result();
  }
  const storeKeeper = people[0];
  const otherPeople = people.length > 1 ? people.slice(1) : people;

  const categories = (await ItemCategories.rawCollection()
    .find({ physicalStoreId }, { projection: { name: 1 } })
    .toArray()) as unknown as Array<{ _id: string; name: string }>;
  const categoryName = new Map(categories.map(c => [c._id, c.name]));
  const locations = (await Locations.rawCollection()
    .find({ physicalStoreId }, { projection: { name: 1 } })
    .toArray()) as unknown as Array<{ _id: string; name: string }>;
  const locationIds = new Map(locations.map(l => [l.name, l._id]));
  const vendors = (await Vendors.rawCollection()
    .find({ physicalStoreId }, { projection: { name: 1 } })
    .toArray()) as unknown as Array<{ _id: string; name: string }>;
  const vendorIds = new Map(vendors.map(v => [v.name, v._id]));

  const items: WorkingItem[] = stockDocs.map(doc => {
    const profile = ITEM_PROFILES.get(doc.name);
    const min = doc.minStockLevel ?? profile?.min ?? 10;
    const level = Math.max(0, doc.currentStockLevel ?? 0);
    return {
      _id: doc._id,
      name: doc.name,
      category: profile?.category ?? categoryName.get(doc.categoryId ?? '') ?? 'Other',
      level,
      startLevel: level,
      price: profile?.price ?? 500,
      min,
      issueMax: profile?.issueMax ?? Math.max(1, Math.round(min / 3)),
      buyQuantity: profile?.buyQuantity ?? Math.max(10, min * 2),
      fractional: (doc.unitOfMeasurement ?? 'quantity') !== 'quantity',
    };
  });
  const categoriesInUse = [...new Set(items.map(i => i.category))];
  const locationFor = (category: string) => {
    const named = (CATEGORY_LOCATIONS[category] ?? []).filter(n => locationIds.has(n));
    if (named.length) return locationIds.get(rnd.pickOne(named));
    return locations.length ? rnd.pickOne(locations)._id : undefined;
  };
  const vendorFor = (category: string) =>
    vendorIds.get(CATEGORY_VENDOR[category] ?? '') ?? (vendors.length ? rnd.pickOne(vendors)._id : undefined);

  const move = (item: WorkingItem, quantity: number, isInflow: boolean) => {
    item.level = roundQuantity(item.level + (isInflow ? quantity : -quantity));
    if (item.level < 0) throw new Error(`Sample data is inconsistent: ${item.name} went below zero.`);
  };
  const quantityOf = (item: WorkingItem, max: number) => {
    const value = item.fractional && max > 4 && rnd.chance(0.3) ? rnd.between(1, max * 2) / 2 : rnd.between(1, max);
    return roundQuantity(value);
  };
  const approval = (date: string) =>
    daysBetween(date, today) > APPROVED_AFTER_DAYS
      ? { approvedOn: karachiTime(addCalendarDays(date, rnd.between(1, 2)), 11), approvedBy: approver }
      : {};
  const stamped = <T extends object>(doc: T, at: Date) => ({
    ...doc,
    createdAt: at,
    createdBy: user._id,
    updatedAt: at,
    updatedBy: user._id,
  });

  const purchaseForms: object[] = [];
  const issuanceForms: object[] = [];
  const stockAdjustments: object[] = [];

  calendarDates(input.fromDate, input.toDate).forEach((date, index) => {
    const at = () => karachiTime(date, rnd.between(10, 17), rnd.between(0, 59));
    const day = karachiTime(date, 0);

    // A purchase every few days: what is running low, plus a few more items.
    if (include.has('PURCHASE_FORMS') && (index % 4 === 0 || rnd.chance(0.08))) {
      const low = items.filter(i => i.level < i.min * 1.5);
      const chosen = [...new Set([...rnd.pickSome(low, 5), ...rnd.pickSome(items, rnd.between(1, 3))])];
      const lines = chosen.map(item => {
        const quantity = roundQuantity(Math.max(1, Math.round(item.buyQuantity * (0.6 + rnd.random() * 0.8))));
        move(item, quantity, true);
        const price = Math.round((quantity * item.price * (0.95 + rnd.random() * 0.15)) / 10) * 10;
        return { stockItemId: item._id, quantity, isInflow: true, price };
      });
      // Now and then something faulty goes back to the vendor.
      if (rnd.chance(0.15)) {
        const item = rnd.pickOne(chosen);
        const quantity = Math.min(item.level, rnd.between(1, 3));
        if (quantity > 0) {
          move(item, quantity, false);
          lines.push({ stockItemId: item._id, quantity, isInflow: false, price: quantity * item.price });
        }
      }
      const mainCategory = rnd.pickOne(chosen).category;
      purchaseForms.push(
        stamped(
          withoutUndefined({
            _id: docId(),
            purchaseDate: day,
            receivedBy: storeKeeper,
            purchasedBy: rnd.pickOne(otherPeople),
            locationId: rnd.chance(0.6) ? locationFor(mainCategory) : undefined,
            physicalStoreId,
            vendorId: rnd.chance(0.8) ? vendorFor(mainCategory) : undefined,
            items: lines,
            notes: rnd.chance(0.25)
              ? rnd.pickOne(['Delivered by the vendor', 'Bought from the market', 'Paid in cash', 'Rest of the order to come next week'])
              : undefined,
            ...approval(date),
          }),
          at()
        )
      );
    }

    // Issuances on most days.
    const issuances = include.has('ISSUANCE_FORMS') && rnd.chance(0.7) ? rnd.between(1, 2) : 0;
    for (let n = 0; n < issuances; n += 1) {
      const category = rnd.pickOne(categoriesInUse);
      const pool = items.filter(i => i.category === category && i.level > 0);
      const lines = rnd.pickSome(pool, rnd.between(1, 5)).map(item => {
        const quantity = Math.min(item.level, quantityOf(item, item.issueMax));
        move(item, quantity, false);
        return { stockItemId: item._id, quantity, isInflow: false };
      });
      // Utensils and crockery lent out sometimes come back.
      if (['Utensils', 'Crockery'].includes(category) && rnd.chance(0.25)) {
        const item = rnd.pickOne(items.filter(i => i.category === category));
        const quantity = rnd.between(1, Math.max(1, Math.floor(item.issueMax / 2)));
        move(item, quantity, true);
        lines.push({ stockItemId: item._id, quantity, isInflow: true });
      }
      if (lines.length === 0) continue;
      issuanceForms.push(
        stamped(
          withoutUndefined({
            _id: docId(),
            issueDate: day,
            issuedBy: storeKeeper,
            issuedTo: rnd.pickOne(otherPeople),
            locationId: locationFor(category),
            physicalStoreId,
            items: lines,
            notes: rnd.chance(0.15)
              ? rnd.pickOne(['For the Thursday langar', 'For the monthly gathering', 'Replacement for broken items', 'Urgent'])
              : undefined,
            ...approval(date),
          }),
          at()
        )
      );
    }

    // A stock count correction now and then.
    if (include.has('STOCK_ADJUSTMENTS') && (index % 11 === 5 || rnd.chance(0.03))) {
      const inStock = items.filter(i => i.level > 0);
      if (inStock.length === 0) return;
      const item = rnd.pickOne(inStock);
      const isInflow = rnd.chance(0.3);
      const quantity = isInflow
        ? rnd.between(1, 3)
        : Math.min(item.level, rnd.between(1, Math.max(1, Math.floor(item.issueMax / 2))));
      move(item, quantity, isInflow);
      stockAdjustments.push(
        stamped(
          {
            _id: docId(),
            physicalStoreId,
            stockItemId: item._id,
            adjustmentDate: day,
            adjustedBy: storeKeeper,
            quantity,
            isInflow,
            adjustmentReason: rnd.pickOne(isInflow ? ADJUSTMENT_IN_REASONS : ADJUSTMENT_OUT_REASONS),
            ...approval(date),
          },
          at()
        )
      );
    }
  });

  // A big issuance at the end of a recent range leaves a few items below
  // their minimum and two out of stock, so the low stock views have
  // something to show.
  if (include.has('ISSUANCE_FORMS') && daysBetween(input.toDate, today) <= 3) {
    const lines: object[] = [];
    rnd.pickSome(items.filter(i => i.level >= i.min), 5).forEach((item, index) => {
      const target = index < 2 ? 0 : Math.max(0, Math.floor(item.min / 2));
      const quantity = roundQuantity(item.level - target);
      if (quantity <= 0) return;
      move(item, quantity, false);
      lines.push({ stockItemId: item._id, quantity, isInflow: false });
    });
    if (lines.length) {
      issuanceForms.push(
        stamped(
          withoutUndefined({
            _id: docId(),
            issueDate: karachiTime(input.toDate, 0),
            issuedBy: storeKeeper,
            issuedTo: rnd.pickOne(otherPeople),
            locationId: locationIds.get('Langar Hall') ?? locationFor('Groceries'),
            physicalStoreId,
            items: lines,
            notes: 'For the annual gathering',
          }),
          karachiTime(input.toDate, 16)
        )
      );
    }
  }

  const changed = items.filter(i => i.level !== i.startLevel);
  await runInTransaction(async () => {
    if (purchaseForms.length) await PurchaseForms.rawCollection().insertMany(purchaseForms);
    if (issuanceForms.length) await IssuanceForms.rawCollection().insertMany(issuanceForms);
    if (stockAdjustments.length) await StockAdjustments.rawCollection().insertMany(stockAdjustments);
    for (const item of changed) {
      await StockItems.rawCollection().updateOne(
        { _id: item._id },
        { $set: { currentStockLevel: item.level, updatedAt: new Date(), updatedBy: user._id } }
      );
    }
  });

  summary
    .add('Purchase forms', purchaseForms.length)
    .add('Issuance forms', issuanceForms.length)
    .add('Stock adjustments', stockAdjustments.length)
    .add('Stock items changed', changed.length);
  const low = items.filter(i => i.level < i.min);
  summary.message(
    `"${store.name}": ${low.length} items are below their minimum, ${low.filter(i => i.level === 0).length} out of stock.`
  );
  return summary.result();
}

