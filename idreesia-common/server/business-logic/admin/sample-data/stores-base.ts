import { storeStockItemImage } from 'meteor/idreesia-common/server/business-logic/inventory/stock-item-images';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import {
  ItemCategories,
  Locations,
  PhysicalStoreAccess,
  PhysicalStores,
  StockItems,
  Vendors,
} from 'meteor/idreesia-common/server/collections/inventory';

import {
  assertSampleDataAllowed,
  docId,
  sampleDataError,
  SampleDataSummary,
  withoutUndefined,
  type SampleDataResult,
  type SampleDataUser,
} from './common';
import { storeSampleItemImages } from './sample-images';
import { ITEMS, LOCATIONS, VENDORS, type LocationRow } from './stores-data';

/*
 * Stores base data: a new store with its setup, ready for transactional data.
 *
 *   - The store, with every user or user group that has access to an existing
 *     store given the same permissions on it.
 *   - Item categories, a tree of locations, and vendors.
 *   - ~55 stock items in all units of measurement, with starting and minimum
 *     stock levels.
 *
 * Every run makes a new store. Nothing outside the new store is changed.
 */

export const STORES_STOCK_LEVELS = ['LOW', 'NORMAL', 'HIGH'] as const;
export type StoresStockLevel = (typeof STORES_STOCK_LEVELS)[number];

const STOCK_FACTOR: Record<StoresStockLevel, number> = { LOW: 0.5, NORMAL: 1, HIGH: 2 };

export interface StoresBaseInput {
  name?: string | null;
  stockLevel?: StoresStockLevel | null;
}


async function storeName(requested: string | null | undefined) {
  const base = requested?.trim() || 'Sample Store';
  const stores = (await PhysicalStores
    .rawCollection()
    .find({}, { projection: { name: 1 } })
    .toArray()) as Array<{ name: string }>;
  const taken = new Set(stores.map(s => s.name));
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base} ${n}`)) n += 1;
  return `${base} ${n}`;
}

export async function addStoresBaseData(
  input: StoresBaseInput,
  user: SampleDataUser
): Promise<SampleDataResult> {
  assertSampleDataAllowed();
  const stockLevel = input.stockLevel ?? 'NORMAL';
  if (!STOCK_FACTOR[stockLevel]) {
    throw sampleDataError('BAD_USER_INPUT', 'Unknown starting stock level.');
  }
  const factor = STOCK_FACTOR[stockLevel];
  const summary = new SampleDataSummary();
  const name = await storeName(input.name);
  const at = new Date();
  const stamped = <T extends object>(doc: T) => ({
    ...doc,
    createdAt: at,
    createdBy: user._id,
    updatedAt: at,
    updatedBy: user._id,
  });

  const accessEntries = (await PhysicalStoreAccess
    .rawCollection()
    .find({}, { projection: { subjectType: 1, subjectId: 1, permissions: 1 } })
    .toArray()) as Array<{ subjectType: string; subjectId: string; permissions: string[] }>;

  const store = stamped({ _id: docId(), name, address: 'Dar-ul-Ehsan, Multan' });
  const physicalStoreId = store._id;

  // The same people that work in the other stores can work in this one.
  const bySubject = new Map<string, { subjectType: string; subjectId: string; permissions: Set<string> }>();
  accessEntries.forEach(({ subjectType, subjectId, permissions }) => {
    const key = `${subjectType}:${subjectId}`;
    const entry = bySubject.get(key) ?? { subjectType, subjectId, permissions: new Set<string>() };
    (permissions ?? []).forEach(p => entry.permissions.add(p));
    bySubject.set(key, entry);
  });
  const access = [...bySubject.values()].map(({ subjectType, subjectId, permissions }) =>
    stamped({ _id: docId(), physicalStoreId, subjectType, subjectId, permissions: [...permissions] })
  );

  const categoryIds: Record<string, string> = {};
  const categories = Object.keys(ITEMS).map(category => {
    const doc = stamped({ _id: docId(), name: category, physicalStoreId });
    categoryIds[category] = doc._id;
    return doc;
  });

  const locations: object[] = [];
  const addLocation = ([locationName, description, children = []]: LocationRow, parentId?: string) => {
    const doc = stamped(
      withoutUndefined({ _id: docId(), name: locationName, parentId, physicalStoreId, description })
    );
    locations.push(doc);
    children.forEach(child => addLocation(child, doc._id));
  };
  LOCATIONS.forEach(location => addLocation(location));

  const vendors = VENDORS.map(([vendorName, contactPerson, contactNumber, address, notes]) =>
    stamped(
      withoutUndefined({ _id: docId(), name: vendorName, physicalStoreId, contactPerson, contactNumber, address, notes })
    )
  );

  const stockItems = Object.entries(ITEMS).flatMap(([category, rows]) =>
    rows.map(([itemName, company, unit, , start, min, , , details]) => {
      const startingStockLevel = Math.max(1, Math.round(start * factor));
      return stamped(
        withoutUndefined({
          _id: docId(),
          physicalStoreId,
          name: itemName,
          company,
          details,
          categoryId: categoryIds[category],
          unitOfMeasurement: unit,
          startingStockLevel,
          minStockLevel: min,
          currentStockLevel: startingStockLevel,
        })
      );
    })
  );

  const imageKeys = await storeSampleItemImages(
    stockItems,
    (stockItemId, image) => storeStockItemImage(stockItemId, image, 'image/jpeg'),
    summary,
    'Stock item photos'
  );
  const stockItemsWithPhotos = stockItems.map(item => {
    const imageKey = imageKeys.get(item._id);
    return imageKey ? { ...item, imageKey } : item;
  });

  await runInTransaction(async () => {
    await PhysicalStores.rawCollection().insertOne(store);
    if (access.length) await PhysicalStoreAccess.rawCollection().insertMany(access);
    await ItemCategories.rawCollection().insertMany(categories);
    await Locations.rawCollection().insertMany(locations);
    await Vendors.rawCollection().insertMany(vendors);
    await StockItems.rawCollection().insertMany(stockItemsWithPhotos);
  });

  summary
    .add('Stores', 1)
    .add('Item categories', categories.length)
    .add('Locations', locations.length)
    .add('Vendors', vendors.length)
    .add('Stock items', stockItems.length)
    .add('Access entries', access.length)
    .message(`Created store "${name}". Generate transactional data for it to add forms and stock movements.`);
  if (access.length === 0) {
    summary.message(
      'No user has access to another store, so nobody was given access to this one (super-admins see every store).'
    );
  }
  return summary.result();
}
