import { storeImage } from 'meteor/idreesia-common/server/business-logic/common/stored-images';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { StorageFolders } from 'meteor/idreesia-common/server/file-storage';
import { Users } from 'meteor/idreesia-common/server/collections/admin';
import { AuditLogs, People } from 'meteor/idreesia-common/server/collections/common';
import {
  PurchasingCatalogItems,
  PurchasingPettyCashExpenseHeads,
  PurchasingPettyCashFunds,
  PurchasingVendors,
} from 'meteor/idreesia-common/server/collections/purchasing';

import {
  assertSampleDataAllowed,
  createSampleRandom,
  daysAgo,
  docId,
  SampleDataSummary,
  withoutUndefined,
  type BaseInput,
  type SampleDataResult,
  type SampleDataUser,
} from './common';
import { storeSampleItemImages } from './sample-images';
import {
  CATALOG_SPECS,
  EXPENSE_HEAD_SPECS,
  FUND_SPECS,
  PurchasingEntityType,
  VENDOR_SPECS,
} from './purchasing-data';

/*
 * Purchasing base data: the setup documents are made from.
 *
 *   - Vendors (one inactive) and catalog items (two inactive).
 *   - Petty cash expense heads (one inactive) and funds (one inactive), with
 *     custodians taken from the users' people, or karkuns.
 *
 * Anything that already exists by name is left as it is, so running it again
 * only adds what is missing. Audit log entries are written for each record.
 */

export const PURCHASING_BASE_OPTIONS = ['VENDORS', 'CATALOG', 'PETTY_CASH'] as const;
export type PurchasingBaseOption = (typeof PURCHASING_BASE_OPTIONS)[number];

async function existingNames(collection: {
  rawCollection(): { find(filter: unknown, options?: unknown): { toArray(): Promise<unknown[]> } };
}) {
  const docs = (await collection
    .rawCollection()
    .find({}, { projection: { name: 1 } })
    .toArray()) as Array<{ name: string }>;
  return new Set(docs.map(d => d.name));
}

async function custodians() {
  const users = (await Users.rawCollection()
    .find({ locked: { $ne: true }, personId: { $exists: true } }, { projection: { personId: 1 } })
    .sort({ lastActiveAt: -1 })
    .limit(50)
    .toArray()) as Array<{ _id: string; personId?: string }>;
  const ids = [...new Set(users.map(u => u.personId).filter(Boolean))] as string[];
  let people = (await People.rawCollection()
    .find({ _id: { $in: ids }, deletedAt: { $exists: false } }, { projection: { _id: 1 } })
    .limit(2)
    .toArray()) as Array<{ _id: string }>;
  if (people.length < 2) {
    people = people.concat(
      (await People.rawCollection()
        .find(
          { _id: { $nin: people.map(p => p._id) }, isKarkun: true, deletedAt: { $exists: false } },
          { projection: { _id: 1 } }
        )
        .limit(2 - people.length)
        .toArray()) as Array<{ _id: string }>
    );
  }
  return people.map(p => p._id);
}

export async function addPurchasingBaseData(
  input: BaseInput<PurchasingBaseOption>,
  user: SampleDataUser,
  options: { seed?: number } = {}
): Promise<SampleDataResult> {
  assertSampleDataAllowed();
  const include = new Set(input.include);
  const summary = new SampleDataSummary();
  const rnd = createSampleRandom(options.seed);
  const now = new Date();
  const setupAt = daysAgo(now, 200, 9);
  const inactiveAt = daysAgo(now, 160, 11);
  const by = user._id;

  const auditLogs: object[] = [];
  const audit = (entityType: string, doc: { _id: string; name: string }, inactive?: boolean) => {
    auditLogs.push({ _id: docId(), entityId: doc._id, entityType, operationType: 'create', operationBy: by, operationTime: setupAt, auditValues: { name: doc.name } });
    if (inactive) {
      auditLogs.push({
        _id: docId(),
        entityId: doc._id,
        entityType,
        operationType: 'update',
        operationBy: by,
        operationTime: inactiveAt,
        auditValues: [JSON.stringify({ fieldName: 'isActive', changedFrom: true, changedTo: false })],
      });
    }
  };
  const stamped = <T extends object>(doc: T, inactive?: boolean) => ({
    ...doc,
    isActive: !inactive,
    createdAt: setupAt,
    createdBy: by,
    updatedAt: inactive ? inactiveAt : setupAt,
    updatedBy: by,
  });

  const vendors: Array<{ _id: string; name: string }> = [];
  if (include.has('VENDORS')) {
    const taken = await existingNames(PurchasingVendors);
    Object.values(VENDOR_SPECS)
      .filter(spec => !taken.has(spec.name))
      .forEach(({ bank, inactive, ...spec }) => {
        const bankFields = bank
          ? {
              bankName: bank[0],
              bankAccountTitle: bank[1],
              bankAccountNumber: `PK${rnd.between(10, 99)}${bank[0].slice(0, 4).toUpperCase()}${rnd.between(1e9, 9e9)}${rnd.between(100000, 999999)}`,
            }
          : {};
        const doc = stamped(withoutUndefined({ _id: docId(), ...spec, ...bankFields }), inactive);
        vendors.push(doc);
        audit(PurchasingEntityType.VENDOR, doc, inactive);
      });
  }

  const catalogItems: Array<{ _id: string; name: string }> = [];
  if (include.has('CATALOG')) {
    const taken = await existingNames(PurchasingCatalogItems);
    Object.values(CATALOG_SPECS)
      .filter(([name]) => !taken.has(name))
      .forEach(([name, unit, category, company, defaultUnitPrice, description, inactive]) => {
        const doc = stamped(withoutUndefined({ _id: docId(), name, unit, category, company, defaultUnitPrice, description }), inactive);
        catalogItems.push(doc);
        audit(PurchasingEntityType.CATALOG_ITEM, doc, inactive);
      });
  }

  const heads: Array<{ _id: string; name: string }> = [];
  const funds: Array<{ _id: string; name: string }> = [];
  if (include.has('PETTY_CASH')) {
    const takenHeads = await existingNames(PurchasingPettyCashExpenseHeads);
    Object.values(EXPENSE_HEAD_SPECS)
      .filter(([name]) => !takenHeads.has(name))
      .forEach(([name, description, inactive]) => {
        const doc = stamped(withoutUndefined({ _id: docId(), name, description, version: 1 }), inactive);
        heads.push(doc);
        audit(PurchasingEntityType.EXPENSE_HEAD, doc, inactive);
      });

    const takenFunds = await existingNames(PurchasingPettyCashFunds);
    const missing = Object.values(FUND_SPECS).filter(spec => !takenFunds.has(spec.name));
    if (missing.length) {
      const people = await custodians();
      if (people.length === 0) {
        summary.message('No people found to be fund custodians, so no petty cash funds were made. Generate HR - Karkuns base data first.');
      } else {
        missing.forEach(({ custodian, inactive, ...spec }) => {
          const doc = stamped(
            withoutUndefined({
              _id: docId(),
              ...spec,
              custodianPersonId: people[custodian] ?? people[0],
              balance: spec.floatAmount,
              version: 1,
            }),
            inactive
          );
          funds.push(doc);
          audit(PurchasingEntityType.FUND, doc, inactive);
        });
      }
    }
  }

  const imageKeys = await storeSampleItemImages(
    catalogItems,
    (itemId, image) => storeImage(StorageFolders.PurchasingCatalogItemImages, itemId, image, 'image/jpeg'),
    summary,
    'Catalog item photos'
  );
  const catalogItemsWithPhotos = catalogItems.map(item => {
    const imageKey = imageKeys.get(item._id);
    return imageKey ? { ...item, imageKey } : item;
  });

  await runInTransaction(async () => {
    if (vendors.length) await PurchasingVendors.rawCollection().insertMany(vendors);
    if (catalogItems.length) await PurchasingCatalogItems.rawCollection().insertMany(catalogItemsWithPhotos);
    if (heads.length) await PurchasingPettyCashExpenseHeads.rawCollection().insertMany(heads);
    if (funds.length) await PurchasingPettyCashFunds.rawCollection().insertMany(funds);
    if (auditLogs.length) await AuditLogs.rawCollection().insertMany(auditLogs);
  });

  if (include.has('VENDORS')) summary.add('Vendors', vendors.length);
  if (include.has('CATALOG')) summary.add('Catalog items', catalogItems.length);
  if (include.has('PETTY_CASH')) summary.add('Expense heads', heads.length).add('Petty cash funds', funds.length);
  if (vendors.length + catalogItems.length + heads.length + funds.length === 0) {
    summary.message('Everything selected already exists, so nothing was added.');
  }
  return summary.result();
}
