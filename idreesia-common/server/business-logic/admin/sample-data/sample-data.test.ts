import { afterEach, describe, expect, it, vi } from 'vitest';

import { AuditLogs, People } from 'meteor/idreesia-common/server/collections/common';
import {
  IssuanceForms,
  PhysicalStores,
  PurchaseForms,
  StockAdjustments,
  StockItems,
} from 'meteor/idreesia-common/server/collections/inventory';
import {
  PurchasingCatalogItems,
  PurchasingOrders,
  PurchasingPettyCashFunds,
  PurchasingPettyCashVouchers,
  PurchasingRequisitions,
  PurchasingVendors,
} from 'meteor/idreesia-common/server/collections/purchasing';

import { assertRange, assertSampleDataAllowed, isSampleDataAllowed, monthsInRange } from './common';
import { getSampleDataStatus } from './status';
import { addStoresBaseData } from './stores-base';
import { addStoresTransactionalData } from './stores-transactional';
import { addPurchasingBaseData } from './purchasing-base';
import { addPurchasingTransactionalData } from './purchasing-transactional';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);
// Face recognition needs native OpenCV, which the photo helpers pull in.
vi.mock('meteor/idreesia-common/server/business-logic/common/compute-image-vector-data', () => ({
  computeVectorFromImageBuffer: vi.fn(),
}));

// Photos: sharp is only installed for the web app, and the stock photos are
// Meteor assets; both are faked, so a photo just passes through.
vi.mock('sharp', () => {
  const sharp = () => {
    const pipeline = {
      rotate: () => pipeline,
      resize: () => pipeline,
      jpeg: () => pipeline,
      toBuffer: async () => Buffer.from('jpeg'),
    };
    return pipeline;
  };
  return { default: sharp };
});
vi.mock('./sample-image-assets', () => ({
  loadSampleImageAssets: async () => ({
    faces: ['ZmFjZS0x', 'ZmFjZS0y'],
    items: { 'basmati rice': 'cmljZQ==', 'a4 paper': 'cGFwZXI=' },
  }),
}));

const user = { _id: 'sa1' };
const TODAY = '2026-12-20';
const environment = process.env.ENVIRONMENT;

const count = (summary: Array<{ label: string; count: number }>, label: string) =>
  summary.find(s => s.label === label)?.count ?? 0;

async function addPeople(n = 6) {
  for (let i = 0; i < n; i += 1) {
    await People.rawCollection().insertOne({ _id: `p${i}`, name: `Person ${i}`, isKarkun: true });
  }
}

afterEach(() => {
  if (environment === undefined) delete process.env.ENVIRONMENT;
  else process.env.ENVIRONMENT = environment;
});

describe('sample data guard', () => {
  it('refuses production and allows other environments', () => {
    expect(isSampleDataAllowed('production')).toBe(false);
    expect(isSampleDataAllowed('staging')).toBe(true);
    expect(isSampleDataAllowed(null)).toBe(true);
    expect(() => assertSampleDataAllowed('production')).toThrow(/production/);
  });

  it('reports the environment', () => {
    process.env.ENVIRONMENT = 'staging';
    expect(getSampleDataStatus()).toEqual({ environment: 'staging', allowed: true });
    process.env.ENVIRONMENT = 'production';
    expect(getSampleDataStatus()).toEqual({ environment: 'production', allowed: false });
  });

  it('refuses every generator in production', async () => {
    process.env.ENVIRONMENT = 'production';
    await expect(addStoresBaseData({}, user)).rejects.toMatchObject({ extensions: { code: 'FORBIDDEN' } });
    await expect(addPurchasingBaseData({ include: ['VENDORS'] }, user)).rejects.toMatchObject({
      extensions: { code: 'FORBIDDEN' },
    });
    expect(await PhysicalStores.rawCollection().countDocuments({})).toBe(0);
  });

  it('checks ranges', () => {
    expect(() => assertRange('2026-12-01', '2026-12-20', TODAY)).not.toThrow();
    expect(() => assertRange('2026-12-10', '2026-12-01', TODAY)).toThrow(/start before/);
    expect(() => assertRange('2026-12-01', '2026-12-21', TODAY)).toThrow(/today or earlier/);
    expect(() => assertRange('2026-08-01', '2026-12-20', TODAY)).toThrow(/3 months/);
    expect(() => assertRange('x', '2026-12-20', TODAY)).toThrow(/two dates/);
  });

  it('lists the months of a range', () => {
    expect(monthsInRange('2026-11-15', '2027-01-02')).toEqual(['11-2026', '12-2026', '01-2027']);
  });
});

describe('stores sample data', () => {
  it('creates a store with its setup, naming it uniquely', async () => {
    const first = await addStoresBaseData({ name: 'Langar Store' }, user);
    expect(count(first.summary, 'Stock items')).toBeGreaterThan(50);
    // Only the items with a stock photo get one, set on the insert itself.
    expect(count(first.summary, 'Stock item photos')).toBe(2);
    const rice = await StockItems.findOneAsync({ name: 'Basmati Rice' });
    expect(rice?.imageKey).toMatch(/^stock-item-images\//);
    expect((await StockItems.findOneAsync({ name: 'Salt' }))?.imageKey).toBeUndefined();
    await addStoresBaseData({ name: 'Langar Store' }, user);
    const names = (await PhysicalStores.rawCollection().find({}).toArray()).map(s => s.name).sort();
    expect(names).toEqual(['Langar Store', 'Langar Store 2']);
  });

  it('adds forms over a range and keeps stock levels in step', async () => {
    await addPeople();
    await addStoresBaseData({ name: 'Sample Store' }, user);
    const store = (await PhysicalStores.rawCollection().find({}).toArray())[0] as { _id: string };
    const before = (await StockItems.rawCollection().find({}).toArray()) as Array<{ _id: string; currentStockLevel: number }>;

    const result = await addStoresTransactionalData(
      {
        physicalStoreId: store._id,
        fromDate: '2026-10-01',
        toDate: '2026-12-19',
        include: ['PURCHASE_FORMS', 'ISSUANCE_FORMS', 'STOCK_ADJUSTMENTS'],
      },
      user,
      { seed: 7, today: TODAY }
    );
    expect(count(result.summary, 'Purchase forms')).toBeGreaterThan(10);
    expect(count(result.summary, 'Issuance forms')).toBeGreaterThan(20);
    expect(count(result.summary, 'Stock adjustments')).toBeGreaterThan(0);

    // Each item's level is its old level plus what the forms moved.
    const net = new Map<string, number>();
    const add = (id: string, quantity: number) => net.set(id, (net.get(id) ?? 0) + quantity);
    for (const form of [
      ...(await PurchaseForms.rawCollection().find({}).toArray()),
      ...(await IssuanceForms.rawCollection().find({}).toArray()),
    ] as Array<{ items: Array<{ stockItemId: string; quantity: number; isInflow: boolean }> }>) {
      form.items.forEach(line => add(line.stockItemId, line.isInflow ? line.quantity : -line.quantity));
    }
    for (const adj of (await StockAdjustments.rawCollection().find({}).toArray()) as Array<{ stockItemId: string; quantity: number; isInflow: boolean }>) {
      add(adj.stockItemId, adj.isInflow ? adj.quantity : -adj.quantity);
    }
    const after = new Map(
      ((await StockItems.rawCollection().find({}).toArray()) as Array<{ _id: string; currentStockLevel: number }>).map(i => [i._id, i.currentStockLevel])
    );
    before.forEach(item => {
      const level = after.get(item._id)!;
      expect(level).toBeGreaterThanOrEqual(0);
      expect(level).toBeCloseTo(item.currentStockLevel + (net.get(item._id) ?? 0), 3);
    });
  });

  it('only makes the selected kinds of form', async () => {
    await addPeople();
    await addStoresBaseData({}, user);
    const store = (await PhysicalStores.rawCollection().find({}).toArray())[0] as { _id: string };
    await addStoresTransactionalData(
      { physicalStoreId: store._id, fromDate: '2026-12-01', toDate: '2026-12-10', include: ['STOCK_ADJUSTMENTS'] },
      user,
      { seed: 3, today: TODAY }
    );
    expect(await PurchaseForms.rawCollection().countDocuments({})).toBe(0);
    expect(await IssuanceForms.rawCollection().countDocuments({})).toBe(0);
  });

  it('says what is missing instead of failing', async () => {
    await PhysicalStores.rawCollection().insertOne({ _id: 's1', name: 'Empty' });
    const result = await addStoresTransactionalData(
      { physicalStoreId: 's1', fromDate: '2026-12-01', toDate: '2026-12-10', include: ['ISSUANCE_FORMS'] },
      user,
      { today: TODAY }
    );
    expect(result.messages.join(' ')).toMatch(/no stock items/);
  });
});

describe('purchasing sample data', () => {
  it('adds the setup once, leaving what exists', async () => {
    await addPeople(2);
    const first = await addPurchasingBaseData({ include: ['VENDORS', 'CATALOG', 'PETTY_CASH'] }, user, { seed: 1 });
    expect(count(first.summary, 'Vendors')).toBe(8);
    expect(count(first.summary, 'Petty cash funds')).toBe(3);
    expect(count(first.summary, 'Catalog item photos')).toBe(2);
    const paper = await PurchasingCatalogItems.findOneAsync({ name: 'A4 Paper' });
    expect(paper?.imageKey).toBeTruthy();
    const second = await addPurchasingBaseData({ include: ['VENDORS', 'CATALOG', 'PETTY_CASH'] }, user, { seed: 1 });
    expect(second.messages.join(' ')).toMatch(/already exists/);
    expect(await PurchasingVendors.rawCollection().countDocuments({})).toBe(8);
    expect(await PurchasingCatalogItems.rawCollection().countDocuments({ isActive: false })).toBe(2);
  });

  it('replays the scenarios for each 30 days of the range', async () => {
    await addPeople(8);
    await addStoresBaseData({ name: 'Langar Kitchen Store' }, user);
    await addPurchasingBaseData({ include: ['VENDORS', 'CATALOG', 'PETTY_CASH'] }, user, { seed: 1 });

    const result = await addPurchasingTransactionalData(
      { fromDate: '2026-10-22', toDate: '2026-12-20', include: ['REQUISITIONS', 'STORE_REQUISITIONS', 'PETTY_CASH'] },
      user,
      { seed: 5, today: TODAY }
    );
    expect(result.messages.join(' ')).toMatch(/2 times/);
    const statuses = new Set(
      ((await PurchasingOrders.rawCollection().find({}).toArray()) as Array<{ status: string }>).map(o => o.status)
    );
    ['draft', 'pending-approval', 'approved', 'sent', 'partially-received', 'received', 'closed', 'cancelled'].forEach(status =>
      expect(statuses).toContain(status)
    );
    const requisitions = (await PurchasingRequisitions.rawCollection().find({}).toArray()) as Array<{ number: string; createdAt: Date }>;
    expect(requisitions.every(r => /^PR-\d{4}-\d{4}$/.test(r.number))).toBe(true);
    expect(new Set(requisitions.map(r => r.number)).size).toBe(requisitions.length);
    // Every document falls inside the range.
    requisitions.forEach(r => {
      expect(r.createdAt.getTime()).toBeGreaterThanOrEqual(new Date('2026-10-21T19:00:00Z').getTime());
      expect(r.createdAt.getTime()).toBeLessThanOrEqual(new Date('2026-12-20T19:00:00Z').getTime());
    });
    expect(await PurchasingPettyCashVouchers.rawCollection().countDocuments({ status: 'approved' })).toBeGreaterThan(0);
    const office = (await PurchasingPettyCashFunds.rawCollection().find({ name: 'Main Office Petty Cash' }).toArray())[0] as { balance: number };
    expect(office.balance).toBeGreaterThanOrEqual(0);
    expect(await AuditLogs.rawCollection().countDocuments({})).toBeGreaterThan(100);
  });

  it('says to generate base data first', async () => {
    const result = await addPurchasingTransactionalData(
      { fromDate: '2026-12-01', toDate: '2026-12-20', include: ['REQUISITIONS', 'PETTY_CASH'] },
      user,
      { today: TODAY }
    );
    expect(result.messages.join(' ')).toMatch(/Generate Purchasing base data first/);
    expect(await PurchasingRequisitions.rawCollection().countDocuments({})).toBe(0);
  });
});
