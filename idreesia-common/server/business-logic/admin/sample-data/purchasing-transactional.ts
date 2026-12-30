/* eslint-disable no-param-reassign -- the scenarios move in-memory documents through their workflow before anything is written */
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { Users } from 'meteor/idreesia-common/server/collections/admin';
import { AuditLogs } from 'meteor/idreesia-common/server/collections/common';
import { PhysicalStores, StockItems } from 'meteor/idreesia-common/server/collections/inventory';
import {
  PurchasingCatalogItems,
  PurchasingCounters,
  PurchasingInvoices,
  PurchasingOrders,
  PurchasingPayments,
  PurchasingPettyCashExpenseHeads,
  PurchasingPettyCashFunds,
  PurchasingPettyCashReplenishments,
  PurchasingPettyCashVouchers,
  PurchasingQuotes,
  PurchasingReceipts,
  PurchasingRequisitions,
  PurchasingVendors,
} from 'meteor/idreesia-common/server/collections/purchasing';

import {
  addCalendarDays,
  addDays,
  assertRange,
  assertSampleDataAllowed,
  calendarDates,
  createSampleRandom,
  docId,
  karachiTime,
  roundMoney,
  roundQuantity,
  SampleDataSummary,
  todayInKarachi,
  withoutUndefined,
  type SampleDataResult,
  type SampleDataUser,
  type TransactionalRangeInput,
} from './common';
import {
  CATALOG_SPECS,
  EXPENSE_HEAD_SPECS,
  FUND_SPECS,
  loadPurchasingActors,
  nameOf,
  PurchasingEntityType as EntityType,
  VENDOR_SPECS,
} from './purchasing-data';

/*
 * Purchasing transactional data: the module's documents over a date range,
 * for the vendors, catalog items, petty cash heads and funds of the base data
 * and the stores that have stock items.
 *
 * The scenarios are replayed once for each 30 days of the range, their days
 * fitted into that window, so every status appears in each:
 *   - Requisitions in every status: draft, submitted, rejected, cancelled,
 *     approved (with open quotes to compare, and one whose only order was
 *     cancelled), ordered and closed. Quotes open, selected and rejected, and
 *     one not tied to a requisition.
 *   - Purchase orders in every status (one requisition split across two
 *     vendors), goods receipts (one voided), invoices unpaid, partly paid,
 *     paid, voided, disputed and one covering two orders, and payments by
 *     cash, transfer and cheque (one bounced).
 *   - Store requisitions and orders in each state, with store receipts that
 *     add to the store's stock.
 *   - Petty cash vouchers in every status (one with store stock lines) and
 *     replenishments approved, rejected and pending, with a cash count
 *     variance.
 *   - Audit log entries for every document.
 *
 * Fund balances, order quantities, invoice paid amounts, requisition
 * statuses, catalog last prices and store stock levels follow the documents.
 * Document numbers come from the module's counters.
 */

export const PURCHASING_TRANSACTIONAL_OPTIONS = [
  'REQUISITIONS',
  'STORE_REQUISITIONS',
  'PETTY_CASH',
] as const;
export type PurchasingTransactionalOption = (typeof PURCHASING_TRANSACTIONAL_OPTIONS)[number];

/** How many days of the range one replay of the scenarios covers. */
const WINDOW_DAYS = 30;
/** The furthest back (in days) the scenarios reach. */
const SCENARIO_SPAN_DAYS = 152;

/** A stock item's unit of measurement as the text a line carries. */
const UNIT_TEXT: Record<string, string> = { quantity: 'unit', ft: 'ft', m: 'm', kg: 'kg', lbs: 'lbs', l: 'l' };

/** Numbered documents and their number prefix (see constants/purchasing.ts). */
const NUMBER_PREFIX: Record<string, string> = {
  requisitions: 'PR',
  orders: 'PO',
  receipts: 'GRN',
  invoices: 'INV',
  payments: 'PAY',
  vouchers: 'PCV',
  replenishments: 'PCR',
};

const SAMPLE_KINDS = ['requisitions', 'quotes', 'orders', 'receipts', 'invoices', 'payments', 'vouchers', 'replenishments'] as const;
type SampleKind = (typeof SAMPLE_KINDS)[number];

const COLLECTIONS = {
  requisitions: PurchasingRequisitions,
  quotes: PurchasingQuotes,
  orders: PurchasingOrders,
  receipts: PurchasingReceipts,
  invoices: PurchasingInvoices,
  payments: PurchasingPayments,
  vouchers: PurchasingPettyCashVouchers,
  replenishments: PurchasingPettyCashReplenishments,
};

const KIND_LABELS: Record<SampleKind, string> = {
  requisitions: 'Requisitions',
  quotes: 'Quotes',
  orders: 'Purchase orders',
  receipts: 'Goods receipts',
  invoices: 'Invoices',
  payments: 'Payments',
  vouchers: 'Petty cash vouchers',
  replenishments: 'Replenishments',
};

type Doc = Record<string, any>;

interface StoreWithItems {
  _id: string;
  name: string;
  items: Doc[];
}

function totalsOf(lines: Doc[]) {
  let subtotal = 0;
  let taxTotal = 0;
  lines.forEach(line => {
    const net = roundMoney(line.quantity * line.unitPrice);
    subtotal += net;
    taxTotal += roundMoney((net * line.taxRate) / 100);
  });
  subtotal = roundMoney(subtotal);
  taxTotal = roundMoney(taxTotal);
  return { subtotal, taxTotal, total: roundMoney(subtotal + taxTotal) };
}

function fail(message: string): never {
  throw new Error(`Sample data is inconsistent: ${message}`);
}

async function byName(collection: { rawCollection(): { find(filter: unknown, options?: unknown): { toArray(): Promise<unknown[]> } } }) {
  const docs = (await collection.rawCollection().find({}).toArray()) as Doc[];
  return new Map(docs.map(d => [d.name as string, d]));
}

async function loadStores(): Promise<StoreWithItems[]> {
  const stores: StoreWithItems[] = [];
  const all = (await PhysicalStores.rawCollection()
    .find({}, { projection: { name: 1 } })
    .sort({ name: 1 })
    .toArray()) as Doc[];
  for (const store of all) {
    const items = (await StockItems.rawCollection()
      .find(
        { physicalStoreId: store._id },
        { projection: { name: 1, company: 1, unitOfMeasurement: 1, physicalStoreId: 1 } }
      )
      .sort({ name: 1 })
      .limit(400)
      .toArray()) as Doc[];
    if (items.length >= 4) stores.push({ _id: store._id, name: store.name, items });
  }
  // Prefer stores whose names suggest the scenarios (kitchen for the langar).
  stores.sort((a, b) => Number(/kitchen|langar|sample/i.test(b.name)) - Number(/kitchen|langar|sample/i.test(a.name)));
  return stores.slice(0, 2);
}

export async function addPurchasingTransactionalData(
  input: TransactionalRangeInput<PurchasingTransactionalOption>,
  user: SampleDataUser,
  options: { seed?: number; today?: string } = {}
): Promise<SampleDataResult> {
  assertSampleDataAllowed();
  const today = options.today ?? todayInKarachi();
  assertRange(input.fromDate, input.toDate, today);
  const include = new Set(input.include);
  const summary = new SampleDataSummary();
  const rnd = createSampleRandom(options.seed);
  const { between } = rnd;

  // ---- Base data -------------------------------------------------------------
  const vendorsByName = await byName(PurchasingVendors);
  const catalogByName = await byName(PurchasingCatalogItems);
  const headsByName = await byName(PurchasingPettyCashExpenseHeads);
  const fundsByName = await byName(PurchasingPettyCashFunds);
  const lookup = <T>(specs: Record<string, T>, nameOfSpec: (spec: T) => string, found: Map<string, Doc>) => {
    const result: Record<string, Doc> = {};
    const missing: string[] = [];
    Object.entries(specs).forEach(([key, spec]) => {
      const doc = found.get(nameOfSpec(spec));
      if (doc) result[key] = doc;
      else missing.push(nameOfSpec(spec));
    });
    return { result, missing };
  };
  const V = lookup(VENDOR_SPECS, s => s.name, vendorsByName);
  const C = lookup(CATALOG_SPECS, s => s[0], catalogByName);
  const H = lookup(EXPENSE_HEAD_SPECS, s => s[0], headsByName);
  const F = lookup(FUND_SPECS, s => s.name, fundsByName);
  const has = (found: { result: Record<string, Doc> }, keys: string[]) => keys.every(k => found.result[k]);

  const canRequisitions = has(V, ['grocer', 'electric', 'hardware', 'stationery', 'cleaning', 'builders', 'kitchen']) && Object.keys(C.result).length >= 25;
  const canStore = has(V, ['grocer', 'electric', 'cleaning']);
  const canPettyCash = has(H, ['tea', 'transport', 'stationery', 'repairs', 'cleaning', 'postage', 'kitchen']) && has(F, ['office', 'langar']) && has(V, ['hardware', 'stationery']);

  const stores = include.has('STORE_REQUISITIONS') || include.has('PETTY_CASH') ? await loadStores() : [];
  const run = {
    requisitions: include.has('REQUISITIONS') && canRequisitions,
    store: include.has('STORE_REQUISITIONS') && canStore && stores.length > 0,
    pettyCash: include.has('PETTY_CASH') && canPettyCash,
  };
  if (include.has('REQUISITIONS') && !run.requisitions) {
    summary.message('Requisitions skipped: the sample vendors and catalog items are missing. Generate Purchasing base data first.');
  }
  if (include.has('STORE_REQUISITIONS') && !run.store) {
    summary.message(
      canStore
        ? 'Store requisitions skipped: no store has at least 4 stock items. Generate Stores base data first.'
        : 'Store requisitions skipped: the sample vendors are missing. Generate Purchasing base data first.'
    );
  }
  if (include.has('PETTY_CASH') && !run.pettyCash) {
    summary.message('Petty cash skipped: the sample expense heads, funds or vendors are missing. Generate Purchasing base data first.');
  }
  if (!run.requisitions && !run.store && !run.pettyCash) return summary.result();

  const { actors } = await loadPurchasingActors(
    async () =>
      (await Users.rawCollection()
        .find({ locked: { $ne: true } }, { projection: { username: 1, displayName: 1, personId: 1, permissions: 1 } })
        .sort({ lastActiveAt: -1, createdAt: 1 })
        .limit(500)
        .toArray()) as Array<{ _id: string }>,
    user._id
  );
  const { requester, approver, buyer, storeKeeper, finance } = actors;
  const [R, A, B, S, Fi] = [requester, approver, buyer, storeKeeper, finance].map(u => u._id);

  // ---- The documents being built, and their audit trail ---------------------
  const docs = Object.fromEntries(SAMPLE_KINDS.map(kind => [kind, [] as Doc[]])) as Record<SampleKind, Doc[]>;
  const auditLogs: Doc[] = [];
  const stockChanges = new Map<string, number>();
  const requisitionsById = new Map<string, Doc>();
  const vendorsById = new Map<string, Doc>(Object.values(V.result).map(v => [v._id, v]));
  // Working copies of the funds: their balances move with the vouchers.
  const funds = new Map<string, Doc>(Object.values(F.result).map(f => [f._id, { ...f }]));
  const fundsTouched = new Set<string>();
  let unpaidVouchers = 0;

  // Where the scenario days land: set for each window of the range.
  let windowEnd = input.toDate;
  let scale = 1;
  const nowTime = new Date();
  /**
   * The time `days` before the window's end at `hour`, with the scenarios'
   * 150 days squeezed into the window. Order is kept exactly; times fall
   * between 9 am and 6 pm.
   */
  const daysAgo = (days: number, hour = 10) => {
    const scaled = (days - hour / 24 + 1) * scale;
    const whole = Math.floor(scaled);
    const fraction = scaled - whole;
    const minutes = Math.round((18 - fraction * 9) * 60);
    const time = karachiTime(addCalendarDays(windowEnd, -whole), Math.floor(minutes / 60), minutes % 60);
    return time > nowTime ? new Date(nowTime) : time;
  };

  const stamped = (doc: Doc, by: string, at: Date): Doc => ({ ...doc, createdAt: at, createdBy: by, updatedAt: at, updatedBy: by });

  /** Logs a create; `values` may be a function, read once numbers are assigned. */
  const auditCreate = (entityType: string, doc: Doc, values: Doc | (() => Doc), by: string, at: Date) => {
    auditLogs.push({ entityId: doc._id, entityType, operationType: 'create', operationBy: by, operationTime: at, values });
  };

  /** Logs a change, as { field: [from, to] } (stored as the app stores them). */
  const auditChange = (entityType: string, entityId: string, changes: Record<string, [unknown, unknown]>, by: string, at: Date) => {
    auditLogs.push({
      entityId,
      entityType,
      operationType: 'update',
      operationBy: by,
      operationTime: at,
      auditValues: Object.entries(changes)
        .filter(([, [from, to]]) => from || to)
        .map(([fieldName, [changedFrom, changedTo]]) => JSON.stringify({ fieldName, changedFrom: changedFrom ?? null, changedTo })),
    });
  };

  /** Moves a document to a new status, as moveStatus / updateIfUnchanged do. */
  const step = (entityType: string, doc: Doc, status: string, by: string, at: Date, fields: Doc = {}) => {
    if (at < doc.updatedAt) fail(`${entityType} ${doc._id} steps back in time.`);
    const from = doc.status;
    Object.assign(doc, { status, ...fields, updatedAt: at, updatedBy: by });
    if (doc.version !== undefined) doc.version += 1;
    const extra = Object.fromEntries(
      ['rejectionReason', 'voidReason'].filter(k => fields[k]).map(k => [k, [undefined, fields[k]] as [unknown, unknown]])
    );
    auditChange(entityType, doc._id, { status: [from, status], ...extra }, by, at);
  };

  /** Records a change to a document that isn't a status move. */
  const touch = (doc: Doc, by: string, at: Date) => {
    doc.updatedAt = at;
    doc.updatedBy = by;
    if (doc.version !== undefined) doc.version += 1;
  };

  const addStock = (stockItemId: string, quantity: number) => {
    stockChanges.set(stockItemId, roundQuantity((stockChanges.get(stockItemId) ?? 0) + quantity));
  };

  // ---- Requisitions ------------------------------------------------------------

  /** An item for a line: a purchasing catalog item, or a store's stock item. */
  const lineItem = (spec: Doc) => {
    if (spec.catalog) {
      const item = spec.catalog;
      return { internalCatalogId: item._id, description: item.name, unit: item.unit, price: spec.price ?? item.defaultUnitPrice };
    }
    const item = spec.stock;
    return {
      externalCatalogId: item._id,
      description: [item.name, item.company].filter(Boolean).join(' - '),
      unit: UNIT_TEXT[item.unitOfMeasurement] ?? 'unit',
      price: spec.price ?? item.samplePrice,
    };
  };

  const requisition = ({ title, purpose, requestedBy, requestedFor, store, neededInDays, items }: Doc, by: string, at: Date) => {
    const lines = items.map((spec: Doc) => {
      const { price, ...item } = lineItem(spec);
      return withoutUndefined({ _id: docId(), ...item, quantity: spec.quantity, estimatedUnitPrice: price });
    });
    const estimatedTotal = roundMoney(lines.reduce((sum: number, l: Doc) => sum + l.quantity * (l.estimatedUnitPrice ?? 0), 0));
    const doc = stamped(
      withoutUndefined({
        _id: docId(),
        title,
        purpose,
        requestedBy,
        requestedFor: store ? store.name : requestedFor,
        neededBy: neededInDays != null ? addDays(at, neededInDays) : undefined,
        ...(store ? { source: 'store', externalSourceId: store._id } : {}),
        lines,
        estimatedTotal,
        status: 'draft',
        version: 1,
      }),
      by,
      at
    );
    docs.requisitions.push(doc);
    requisitionsById.set(doc._id, doc);
    auditCreate(EntityType.REQUISITION, doc, () => ({ number: doc.number, title }), by, at);
    return doc;
  };

  const submitRequisition = (doc: Doc, by: string, at: Date) =>
    step(EntityType.REQUISITION, doc, 'submitted', by, at, { submittedAt: at, submittedBy: by });
  const approveRequisition = (doc: Doc, by: string, at: Date) =>
    step(EntityType.REQUISITION, doc, 'approved', by, at, { approvedAt: at, approvedBy: by });
  const rejectRequisition = (doc: Doc, reason: string, by: string, at: Date) =>
    step(EntityType.REQUISITION, doc, 'rejected', by, at, { rejectedAt: at, rejectedBy: by, rejectionReason: reason });
  const cancelRequisition = (doc: Doc, by: string, at: Date) =>
    step(EntityType.REQUISITION, doc, 'cancelled', by, at, { cancelledAt: at, cancelledBy: by });

  /** A requisition raised, submitted and approved, a day apart. */
  const approvedRequisition = (values: Doc, { raisedBy, approvedBy }: { raisedBy: string; approvedBy: string }, raisedDaysAgo: number) => {
    const doc = requisition(values, raisedBy, daysAgo(raisedDaysAgo, 9));
    submitRequisition(doc, raisedBy, daysAgo(raisedDaysAgo, 11));
    approveRequisition(doc, approvedBy, daysAgo(raisedDaysAgo - 1, 10));
    return doc;
  };

  /** Keeps an ordered requisition in step with its orders (syncRequisitionClosure). */
  const syncRequisitionClosure = (requisitionId: string, by: string, at: Date) => {
    const doc = requisitionsById.get(requisitionId)!;
    if (doc.status !== 'ordered' && doc.status !== 'closed') return;
    const orders = docs.orders.filter(o => o.requisitionId === requisitionId && o.status !== 'cancelled');
    const allDone = orders.length > 0 && orders.every(o => ['received', 'closed'].includes(o.status));
    const target = allDone ? 'closed' : 'ordered';
    if (target !== doc.status) step(EntityType.REQUISITION, doc, target, by, at);
  };

  // ---- Quotes ------------------------------------------------------------------

  /** A vendor's prices for a requisition's lines (or free lines without one). */
  const quote = ({ requisition: req, vendor: v, priceFactor = 1, validForDays, reference, notes, items }: Doc, by: string, at: Date) => {
    const lines = req
      ? req.lines.map((l: Doc) =>
          withoutUndefined({
            _id: docId(),
            requisitionLineId: l._id,
            internalCatalogId: l.internalCatalogId,
            externalCatalogId: l.externalCatalogId,
            description: l.description,
            unit: l.unit,
            quantity: l.quantity,
            unitPrice: roundMoney((l.estimatedUnitPrice ?? 100) * priceFactor),
          })
        )
      : items.map((spec: Doc) => {
          const { price, ...item } = lineItem(spec);
          return { _id: docId(), ...item, quantity: spec.quantity, unitPrice: roundMoney(price * priceFactor) };
        });
    const total = roundMoney(lines.reduce((sum: number, l: Doc) => sum + roundMoney(l.quantity * l.unitPrice), 0));
    const doc = stamped(
      withoutUndefined({
        _id: docId(),
        requisitionId: req?._id,
        vendorId: v._id,
        reference,
        quoteDate: at,
        validUntil: validForDays != null ? addDays(at, validForDays) : undefined,
        lines,
        total,
        status: 'received',
        notes,
        version: 1,
      }),
      by,
      at
    );
    docs.quotes.push(doc);
    auditCreate(EntityType.QUOTE, doc, { vendorId: v._id, total }, by, at);
    return doc;
  };

  /** Picks a quote; the requisition's other open quotes are rejected. */
  const selectQuote = (doc: Doc, by: string, at: Date) => {
    docs.quotes
      .filter(q => q.requisitionId && q.requisitionId === doc.requisitionId && q._id !== doc._id && q.status === 'received')
      .forEach(other => step(EntityType.QUOTE, other, 'rejected', by, at));
    step(EntityType.QUOTE, doc, 'selected', by, at);
  };

  // ---- Purchase orders -----------------------------------------------------------

  /** Marks the requisition ordered when an order is made from it (linkRequisition). */
  const linkRequisition = (req: Doc, by: string, at: Date) => {
    if (req.status === 'approved' || req.status === 'closed') step(EntityType.REQUISITION, req, 'ordered', by, at);
    else if (req.status !== 'ordered') fail(`requisition ${req.title} is ${req.status}, so it can't be ordered.`);
  };

  /**
   * An order made from a requisition (its lines, or `lineIndexes` of them) or
   * from a quote. Prices are the quote's, or the estimate times `priceFactor`.
   */
  const order = (
    { requisition: req, quote: q, vendor: v, lineIndexes, priceFactor = 1, taxRate = 0, discount = 0, shipping = 0, expectedInDays, deliveryAddress, notes }: Doc,
    by: string,
    at: Date
  ) => {
    const theVendor = v ?? vendorsById.get(q.vendorId);
    const source = q
      ? q.lines.map((l: Doc) => ({ ...l, price: l.unitPrice }))
      : req.lines
          .filter((_: Doc, i: number) => !lineIndexes || lineIndexes.includes(i))
          .map((l: Doc) => ({ ...l, requisitionLineId: l._id, price: roundMoney((l.estimatedUnitPrice ?? 0) * priceFactor) }));
    const lines = source.map((l: Doc) =>
      withoutUndefined({
        _id: docId(),
        requisitionLineId: l.requisitionLineId,
        internalCatalogId: l.internalCatalogId,
        externalCatalogId: l.externalCatalogId,
        description: l.description,
        unit: l.unit,
        quantity: l.quantity,
        unitPrice: l.price,
        taxRate,
        receivedQuantity: 0,
        invoicedQuantity: 0,
      })
    );
    const { subtotal, taxTotal } = totalsOf(lines);
    const total = roundMoney(subtotal + taxTotal - discount + shipping);
    if (q && q.status === 'received') selectQuote(q, by, at);
    linkRequisition(req, by, at);
    const doc = stamped(
      withoutUndefined({
        _id: docId(),
        vendorId: theVendor._id,
        requisitionId: req._id,
        quoteId: q?._id,
        ...(req.source ? { source: req.source, externalSourceId: req.externalSourceId } : {}),
        orderDate: at,
        expectedDeliveryDate: expectedInDays != null ? addDays(at, expectedInDays) : undefined,
        deliveryAddress,
        paymentTermsDays: theVendor.paymentTermsDays,
        notes,
        lines,
        subtotal,
        taxTotal,
        discount,
        shipping,
        total,
        status: 'draft',
        version: 1,
      }),
      by,
      at
    );
    docs.orders.push(doc);
    auditCreate(
      EntityType.ORDER,
      doc,
      () => withoutUndefined({ number: doc.number, vendorId: doc.vendorId, total, requisitionId: req._id, quoteId: q?._id }),
      by,
      at
    );
    return doc;
  };

  const submitOrder = (doc: Doc, by: string, at: Date) =>
    step(EntityType.ORDER, doc, 'pending-approval', by, at, { submittedAt: at, submittedBy: by });
  const approveOrder = (doc: Doc, by: string, at: Date) =>
    step(EntityType.ORDER, doc, 'approved', by, at, { approvedAt: at, approvedBy: by });
  const sendOrder = (doc: Doc, by: string, at: Date) => step(EntityType.ORDER, doc, 'sent', by, at, { sentAt: at, sentBy: by });
  const returnOrder = (doc: Doc, reason: string, by: string, at: Date) =>
    step(EntityType.ORDER, doc, 'draft', by, at, { rejectionReason: reason });

  const closeOrder = (doc: Doc, by: string, at: Date) => {
    step(EntityType.ORDER, doc, 'closed', by, at, { closedAt: at, closedBy: by });
    syncRequisitionClosure(doc.requisitionId, by, at);
  };

  /** Cancels an order; the requisition can be ordered again if no live order is left. */
  const cancelOrder = (doc: Doc, by: string, at: Date) => {
    step(EntityType.ORDER, doc, 'cancelled', by, at, { cancelledAt: at, cancelledBy: by });
    const live = docs.orders.filter(o => o.requisitionId === doc.requisitionId && o._id !== doc._id && o.status !== 'cancelled');
    if (live.length) syncRequisitionClosure(doc.requisitionId, by, at);
    else {
      const req = requisitionsById.get(doc.requisitionId)!;
      if (req.status === 'ordered') step(EntityType.REQUISITION, req, 'approved', by, at);
    }
  };

  /** Raised, submitted, approved and (unless `send` is false) sent. */
  const sentOrder = (values: Doc, roles: { buyer: string; approver: string }, raisedDaysAgo: number, { send = true } = {}) => {
    const doc = order(values, roles.buyer, daysAgo(raisedDaysAgo, 10));
    submitOrder(doc, roles.buyer, daysAgo(raisedDaysAgo, 12));
    approveOrder(doc, roles.approver, daysAgo(raisedDaysAgo - 1, 9));
    if (send) sendOrder(doc, roles.buyer, daysAgo(raisedDaysAgo - 1, 15));
    return doc;
  };

  const receivingStatus = (doc: Doc) => {
    if (doc.lines.every((l: Doc) => l.receivedQuantity >= l.quantity)) return 'received';
    if (doc.lines.some((l: Doc) => l.receivedQuantity > 0)) return 'partially-received';
    return doc.sentAt ? 'sent' : 'approved';
  };

  /** Moves an order's received quantities and its status with them. */
  const changeReceived = (doc: Doc, perLine: Map<string, number>, by: string, at: Date) => {
    doc.lines = doc.lines.map((l: Doc) => ({ ...l, receivedQuantity: roundQuantity(l.receivedQuantity + (perLine.get(l._id) ?? 0)) }));
    const status = receivingStatus(doc);
    if (status !== doc.status) step(EntityType.ORDER, doc, status, by, at);
    else touch(doc, by, at);
    syncRequisitionClosure(doc.requisitionId, by, at);
  };

  // ---- Goods receipts --------------------------------------------------------------

  /**
   * Goods received against an order: `lines` is [lineIndex, accepted,
   * rejected?, remarks?]. A store order's goods go into the store's stock.
   */
  const receipt = (ord: Doc, { lines: inputs, receivedBy, deliveryNoteNo, notes }: Doc, by: string, at: Date) => {
    if (!['approved', 'sent', 'partially-received'].includes(ord.status)) fail(`order ${ord._id} can't be received (${ord.status}).`);
    const perLine = new Map<string, number>();
    const lines = inputs.map(([index, accepted, rejected = 0, remarks]: [number, number, number?, string?]) => {
      const l = ord.lines[index];
      if (roundQuantity(l.receivedQuantity + accepted) > l.quantity) fail(`receiving more "${l.description}" than ordered.`);
      perLine.set(l._id, accepted);
      return withoutUndefined({
        _id: docId(),
        orderLineId: l._id,
        externalCatalogId: l.externalCatalogId,
        description: l.description,
        unit: l.unit,
        receivedQuantity: accepted,
        rejectedQuantity: rejected,
        remarks,
      });
    });
    changeReceived(ord, perLine, by, at);
    const isStore = ord.source === 'store';
    if (isStore) {
      lines.filter((l: Doc) => l.externalCatalogId && l.receivedQuantity > 0).forEach((l: Doc) => addStock(l.externalCatalogId, l.receivedQuantity));
    }
    const doc = stamped(
      withoutUndefined({
        _id: docId(),
        orderId: ord._id,
        vendorId: ord.vendorId,
        ...(isStore ? { source: ord.source, externalSourceId: ord.externalSourceId } : {}),
        receivedDate: at,
        receivedBy,
        deliveryNoteNo,
        notes,
        lines,
        status: 'posted',
      }),
      by,
      at
    );
    docs.receipts.push(doc);
    auditCreate(EntityType.RECEIPT, doc, () => ({ number: doc.number, orderId: ord._id }), by, at);
    return doc;
  };

  /** Fully receives whatever is still due on the order. */
  const receiveRest = (ord: Doc, values: Doc, by: string, at: Date) =>
    receipt(
      ord,
      {
        ...values,
        lines: ord.lines
          .map((l: Doc, i: number) => [i, roundQuantity(l.quantity - l.receivedQuantity)])
          .filter(([, quantity]: [number, number]) => quantity > 0),
      },
      by,
      at
    );

  /** Receives about half of every line. */
  const receiveHalf = (ord: Doc, values: Doc, by: string, at: Date) =>
    receipt(ord, { ...values, lines: ord.lines.map((l: Doc, i: number) => [i, Math.max(1, Math.floor(l.quantity / 2))]) }, by, at);

  const voidReceipt = (doc: Doc, reason: string, by: string, at: Date) => {
    const ord = docs.orders.find(o => o._id === doc.orderId)!;
    const perLine = new Map<string, number>();
    doc.lines.forEach((l: Doc) => perLine.set(l.orderLineId, (perLine.get(l.orderLineId) ?? 0) - l.receivedQuantity));
    if (ord.lines.some((l: Doc) => roundQuantity(l.receivedQuantity + (perLine.get(l._id) ?? 0)) < l.invoicedQuantity)) {
      fail(`receipt ${doc._id} is already invoiced.`);
    }
    changeReceived(ord, perLine, by, at);
    if (doc.source === 'store') doc.lines.filter((l: Doc) => l.externalCatalogId).forEach((l: Doc) => addStock(l.externalCatalogId, -l.receivedQuantity));
    step(EntityType.RECEIPT, doc, 'voided', by, at, { voidedAt: at, voidedBy: by, voidReason: reason });
  };

  // ---- Invoices and payments ---------------------------------------------------------

  const statusForPaid = (total: number, paid: number) => {
    if (paid <= 0) return 'unpaid';
    return paid >= total ? 'paid' : 'partially-paid';
  };

  /**
   * A vendor's bill: `lines` is [order, lineIndex, quantity, unitPrice?].
   * Billing more than was received marks it disputed (allowOverBilling).
   */
  const invoice = (v: Doc, { vendorInvoiceNo, lines: inputs, notes, dueDate }: Doc, by: string, at: Date) => {
    const billed = new Map<string, number>();
    let overBilled = false;
    const lines = inputs.map(([ord, index, quantity, unitPrice]: [Doc, number, number, number?]) => {
      if (ord.vendorId !== v._id) fail(`invoice ${vendorInvoiceNo} bills another vendor's order.`);
      if (!['approved', 'sent', 'partially-received', 'received'].includes(ord.status)) fail(`order ${ord._id} can't be invoiced (${ord.status}).`);
      const l = ord.lines[index];
      const total = roundQuantity((billed.get(l._id) ?? 0) + quantity);
      billed.set(l._id, total);
      if (roundQuantity(l.invoicedQuantity + total) > l.receivedQuantity) overBilled = true;
      return withoutUndefined({
        _id: docId(),
        internalCatalogId: l.internalCatalogId,
        externalCatalogId: l.externalCatalogId,
        orderId: ord._id,
        orderLineId: l._id,
        description: l.description,
        unit: l.unit,
        quantity,
        unitPrice: unitPrice ?? l.unitPrice,
        taxRate: l.taxRate,
      });
    });
    const orders = [...new Set(inputs.map(([ord]: [Doc]) => ord))] as Doc[];
    orders.forEach(ord => {
      ord.lines = ord.lines.map((l: Doc) => ({ ...l, invoicedQuantity: roundQuantity(l.invoicedQuantity + (billed.get(l._id) ?? 0)) }));
      touch(ord, by, at);
    });
    const { subtotal, taxTotal, total } = totalsOf(lines);
    const terms = orders.map(o => o.paymentTermsDays).filter(d => d != null) as number[];
    const doc = stamped(
      withoutUndefined({
        _id: docId(),
        vendorInvoiceNo,
        vendorId: v._id,
        orderIds: orders.map(o => o._id),
        invoiceDate: at,
        dueDate: dueDate ?? addDays(at, terms.length ? Math.min(...terms) : v.paymentTermsDays ?? 0),
        notes,
        lines,
        subtotal,
        taxTotal,
        total,
        paidAmount: 0,
        status: 'unpaid',
        isDisputed: overBilled,
      }),
      by,
      at
    );
    docs.invoices.push(doc);
    auditCreate(EntityType.INVOICE, doc, () => ({ number: doc.number, vendorInvoiceNo, total, isDisputed: overBilled }), by, at);
    return doc;
  };

  const voidInvoice = (doc: Doc, by: string, at: Date) => {
    if (doc.paidAmount > 0) fail(`invoice ${doc.vendorInvoiceNo} is paid.`);
    doc.lines.forEach((line: Doc) => {
      const ord = docs.orders.find(o => o._id === line.orderId)!;
      ord.lines = ord.lines.map((l: Doc) => (l._id === line.orderLineId ? { ...l, invoicedQuantity: roundQuantity(l.invoicedQuantity - line.quantity) } : l));
      touch(ord, by, at);
    });
    step(EntityType.INVOICE, doc, 'voided', by, at, { voidedAt: at, voidedBy: by });
  };

  const setPaid = (inv: Doc, paidAmount: number, by: string, at: Date) => {
    const status = statusForPaid(inv.total, paidAmount);
    const from = inv.status;
    Object.assign(inv, { paidAmount, status, updatedAt: at, updatedBy: by });
    inv.version = (inv.version ?? 0) + 1;
    if (status !== from) auditChange(EntityType.INVOICE, inv._id, { status: [from, status] }, by, at);
  };

  /** Pays invoices of one vendor: `allocations` is [invoice, amount] ('rest' pays what is owed). */
  const payment = (v: Doc, { method, reference, notes, allocations: inputs }: Doc, by: string, at: Date) => {
    const allocations = inputs.map(([inv, amountOrRest]: [Doc, number | 'rest']) => {
      const owed = roundMoney(inv.total - inv.paidAmount);
      const amount = amountOrRest === 'rest' ? owed : roundMoney(amountOrRest);
      if (inv.vendorId !== v._id || ['voided', 'paid'].includes(inv.status) || amount <= 0 || amount > owed) {
        fail(`can't pay ${amount} on invoice ${inv.vendorInvoiceNo}.`);
      }
      setPaid(inv, roundMoney(inv.paidAmount + amount), by, at);
      return { invoiceId: inv._id, amount };
    });
    const amount = roundMoney(allocations.reduce((sum: number, a: Doc) => sum + a.amount, 0));
    const doc = stamped(
      withoutUndefined({ _id: docId(), vendorId: v._id, paymentDate: at, method, reference, notes, amount, allocations, status: 'posted' }),
      by,
      at
    );
    docs.payments.push(doc);
    auditCreate(EntityType.PAYMENT, doc, () => ({ number: doc.number, amount, vendorId: v._id }), by, at);
    return doc;
  };

  const voidPayment = (doc: Doc, reason: string, by: string, at: Date) => {
    doc.allocations.forEach(({ invoiceId, amount }: Doc) => {
      const inv = docs.invoices.find(i => i._id === invoiceId)!;
      setPaid(inv, roundMoney(inv.paidAmount - amount), by, at);
    });
    step(EntityType.PAYMENT, doc, 'voided', by, at, { voidedAt: at, voidedBy: by, voidReason: reason });
  };

  // ---- Petty cash ---------------------------------------------------------------------

  const fundOf = (doc: Doc) => funds.get(doc.fundId)!;
  const moveBalance = (f: Doc, amount: number, by: string, at: Date) => {
    f.balance = roundMoney((f.balance ?? 0) + amount);
    f.updatedAt = at;
    f.updatedBy = by;
    fundsTouched.add(f._id);
  };

  /** `lines` items: { description, unit, quantity, unitPrice, stock? } (stock: a store's stock item). */
  const voucher = (f: Doc, head: Doc, { payee, vendor: v, purpose, lines: inputs }: Doc, by: string, at: Date) => {
    const lines = inputs.map(({ description, unit = 'each', quantity, unitPrice, stock }: Doc) =>
      withoutUndefined({
        _id: docId(),
        description: stock ? [stock.name, stock.company].filter(Boolean).join(' - ') : description,
        unit: stock ? UNIT_TEXT[stock.unitOfMeasurement] ?? 'unit' : unit,
        quantity,
        unitPrice,
        amount: roundMoney(quantity * unitPrice),
        physicalStoreId: stock?.physicalStoreId,
        externalCatalogId: stock?._id,
      })
    );
    const total = roundMoney(lines.reduce((sum: number, l: Doc) => sum + l.amount, 0));
    const doc = stamped(
      withoutUndefined({
        _id: docId(),
        fundId: f._id,
        expenseHeadId: head._id,
        voucherDate: at,
        payee,
        vendorId: v?._id,
        purpose,
        lines,
        total,
        status: 'draft',
        version: 1,
      }),
      by,
      at
    );
    docs.vouchers.push(doc);
    auditCreate(EntityType.VOUCHER, doc, () => ({ number: doc.number, total }), by, at);
    return doc;
  };

  const submitVoucher = (doc: Doc, by: string, at: Date) => {
    const f = fundOf(doc);
    if (f.perTransactionLimit != null && doc.total > f.perTransactionLimit) fail(`voucher of ${doc.total} is over the fund's limit.`);
    step(EntityType.VOUCHER, doc, 'submitted', by, at, { submittedAt: at, submittedBy: by });
  };

  /** Bundles approved vouchers for a top-up; `shortBy` records a cash count that is short. */
  const replenishment = (f: Doc, vouchers: Doc[], { notes, shortBy }: Doc, by: string, at: Date) => {
    vouchers.forEach(v => {
      if (v.status !== 'approved' || v.replenishmentId) fail(`voucher ${v._id} can't be replenished.`);
    });
    const amount = roundMoney(vouchers.reduce((sum, v) => sum + v.total, 0));
    const countedCash = shortBy != null ? roundMoney(f.balance - shortBy) : undefined;
    const doc = stamped(
      withoutUndefined({
        _id: docId(),
        fundId: f._id,
        voucherIds: vouchers.map(v => v._id),
        amount,
        countedCash,
        variance: countedCash != null ? roundMoney(countedCash - f.balance) : undefined,
        notes,
        status: 'submitted',
        version: 1,
      }),
      by,
      at
    );
    docs.replenishments.push(doc);
    vouchers.forEach(v => {
      v.replenishmentId = doc._id;
    });
    auditCreate(EntityType.REPLENISHMENT, doc, () => ({ number: doc.number, amount }), by, at);
    return doc;
  };

  const approveReplenishment = (doc: Doc, by: string, at: Date) => {
    step(EntityType.REPLENISHMENT, doc, 'approved', by, at, { approvedAt: at, approvedBy: by });
    moveBalance(fundOf(doc), doc.amount, by, at);
  };

  const rejectReplenishment = (doc: Doc, reason: string, by: string, at: Date) => {
    step(EntityType.REPLENISHMENT, doc, 'rejected', by, at, { rejectedAt: at, rejectedBy: by, rejectionReason: reason });
    docs.vouchers
      .filter(v => doc.voucherIds.includes(v._id) && v.replenishmentId === doc._id)
      .forEach(v => {
        delete v.replenishmentId;
      });
  };

  /**
   * A fund that ran low (earlier runs and windows leave vouchers waiting for
   * replenishment) is topped up first with an approved replenishment of
   * this run's approved, unreplenished vouchers.
   */
  const ensureCash = (f: Doc, amount: number, at: Date) => {
    if (f.balance >= amount) return true;
    const waiting = docs.vouchers.filter(v => v.fundId === f._id && v.status === 'approved' && !v.replenishmentId && v.updatedAt <= at);
    if (waiting.length) {
      const before = new Date(at.getTime() - 60 * 60 * 1000);
      const doc = replenishment(f, waiting, { notes: 'Top-up before the next vouchers' }, R, before);
      approveReplenishment(doc, Fi, new Date(before.getTime() + 30 * 60 * 1000));
    }
    return f.balance >= amount;
  };

  /** Approving spends the cash and receives any stock lines into their stores. */
  const approveVoucher = (doc: Doc, by: string, at: Date) => {
    const f = fundOf(doc);
    if (!ensureCash(f, doc.total, at)) return false;
    step(EntityType.VOUCHER, doc, 'approved', by, at, { approvedAt: at, approvedBy: by });
    moveBalance(f, -doc.total, by, at);
    doc.lines.filter((l: Doc) => l.externalCatalogId).forEach((l: Doc) => addStock(l.externalCatalogId, l.quantity));
    return true;
  };

  const rejectVoucher = (doc: Doc, reason: string, by: string, at: Date) =>
    step(EntityType.VOUCHER, doc, 'rejected', by, at, { rejectedAt: at, rejectedBy: by, rejectionReason: reason });

  const voidVoucher = (doc: Doc, reason: string, by: string, at: Date) => {
    moveBalance(fundOf(doc), doc.total, by, at);
    doc.lines.filter((l: Doc) => l.externalCatalogId).forEach((l: Doc) => addStock(l.externalCatalogId, -l.quantity));
    step(EntityType.VOUCHER, doc, 'voided', by, at, { voidedAt: at, voidedBy: by, voidReason: reason });
  };

  /** Submits and approves a voucher, a few hours after it is raised. Null if the fund can't pay it. */
  const approvedVoucher = (f: Doc, head: Doc, values: Doc, cash: { custodian: string; approver: string }, raisedDaysAgo: number) => {
    const doc = voucher(f, head, values, cash.custodian, daysAgo(raisedDaysAgo, 10));
    submitVoucher(doc, cash.custodian, daysAgo(raisedDaysAgo, 12));
    if (approveVoucher(doc, cash.approver, daysAgo(raisedDaysAgo, 16))) return doc;
    unpaidVouchers += 1;
    return null;
  };

  /** `count` different items of a store, each with a made-up price. */
  const storeItems = (store: StoreWithItems, count: number) =>
    rnd.pickSome(store.items, count).map(item => ({ ...item, samplePrice: between(5, 300) * 10 }));

  const due = (ord: Doc) =>
    ord.lines
      .map((l: Doc, i: number) => [ord, i, roundQuantity(l.receivedQuantity - l.invoicedQuantity)])
      .filter(([, , q]: [Doc, number, number]) => q > 0);

  // ---- The scenarios ----------------------------------------------------------------------

  const roles = { raisedBy: R, approvedBy: A };
  const po = { buyer: B, approver: A };
  const hall = 'Main Hall, Dar-ul-Ehsan';
  const kitchen = 'Langar Kitchen';
  const ref = () => between(10000, 99999);

  const requisitionScenarios = () => {
    const v = V.result;
    const c = C.result;
    // Closed: received in two deliveries, each billed; one bill voided and
    // re-entered; both paid with one bank transfer.
    const reqGathering = approvedRequisition({ title: 'Groceries for the annual gathering', purpose: 'Langar for three days of the annual gathering', requestedBy: nameOf(requester), requestedFor: kitchen, neededInDays: 14, items: [{ catalog: c.rice, quantity: 500 }, { catalog: c.oil, quantity: 120 }, { catalog: c.sugar, quantity: 200 }, { catalog: c.tea, quantity: 15 }] }, roles, 96);
    const poGathering = sentOrder({ requisition: reqGathering, vendor: v.grocer, priceFactor: 0.97, deliveryAddress: kitchen, expectedInDays: 7, shipping: 1500, notes: 'Deliver to the langar kitchen store room.' }, po, 93);
    receiveHalf(poGathering, { receivedBy: nameOf(storeKeeper), deliveryNoteNo: `DN-${ref()}`, notes: 'First delivery' }, S, daysAgo(86, 11));
    const invGathering1 = invoice(v.grocer, { vendorInvoiceNo: `AMT-${ref()}`, lines: poGathering.lines.map((l: Doc, i: number) => [poGathering, i, l.receivedQuantity]) }, Fi, daysAgo(85, 15));
    receiveRest(poGathering, { receivedBy: nameOf(storeKeeper), deliveryNoteNo: `DN-${ref()}` }, S, daysAgo(81, 10));
    const wrongNo = `AMT-${ref()}`;
    const invWrong = invoice(v.grocer, { vendorInvoiceNo: wrongNo, notes: 'Entered with the wrong prices', lines: due(poGathering).map(([o, i, q]: [Doc, number, number]) => [o, i, q, roundMoney(o.lines[i].unitPrice * 1.1)]) }, Fi, daysAgo(80, 12));
    voidInvoice(invWrong, Fi, daysAgo(80, 16));
    const invGathering2 = invoice(v.grocer, { vendorInvoiceNo: `${wrongNo}A`, lines: due(poGathering) }, Fi, daysAgo(79, 11));
    payment(v.grocer, { method: 'bank-transfer', reference: `IBFT ${between(10000000, 99999999)}`, notes: 'Both deliveries of the gathering groceries', allocations: [[invGathering1, 'rest'], [invGathering2, 'rest']] }, Fi, daysAgo(60, 14));

    // Closed short: part received, then closed; the bill is overdue and the
    // cheque that paid it bounced.
    const reqWashrooms = approvedRequisition({ title: 'Sanitary fittings for the washrooms', purpose: 'Replace the leaking taps and pipes in the guest washrooms', requestedBy: nameOf(requester), requestedFor: 'Guest House', items: [{ catalog: c.tap, quantity: 24 }, { catalog: c.pipe, quantity: 40 }] }, roles, 150);
    const poWashrooms = sentOrder({ requisition: reqWashrooms, vendor: v.hardware, taxRate: 17, expectedInDays: 10 }, po, 146);
    receipt(poWashrooms, { lines: [[0, 16, 2, '2 taps cracked, returned'], [1, 40]], receivedBy: nameOf(storeKeeper), deliveryNoteNo: `PHS-${ref()}` }, S, daysAgo(132, 12));
    const invWashrooms = invoice(v.hardware, { vendorInvoiceNo: `PHS/INV/${ref()}`, lines: due(poWashrooms) }, Fi, daysAgo(130, 10));
    closeOrder(poWashrooms, B, daysAgo(120, 10));
    const bounced = payment(v.hardware, { method: 'cheque', reference: `Cheque ${between(1000000, 9999999)}`, allocations: [[invWashrooms, 'rest']] }, Fi, daysAgo(100, 11));
    voidPayment(bounced, 'Cheque returned unpaid by the bank', Fi, daysAgo(94, 10));

    // Closed: received in full; billed together with the split order below.
    const reqTrays = approvedRequisition({ title: 'Serving trays for the langar hall', requestedBy: nameOf(requester), requestedFor: kitchen, items: [{ catalog: c.tray, quantity: 60 }] }, roles, 122);
    const poTrays = sentOrder({ requisition: reqTrays, vendor: v.kitchen, priceFactor: 0.95, expectedInDays: 5 }, po, 119);
    receiveRest(poTrays, { receivedBy: nameOf(storeKeeper), deliveryNoteNo: `RKE-${ref()}` }, S, daysAgo(112, 11));

    // Ordered: split across two vendors; one received, one sent and late.
    const reqUpgrade = approvedRequisition({ title: 'Kitchen equipment upgrade', purpose: 'Bigger pots and more trays for the Urs langar', requestedBy: nameOf(requester), requestedFor: kitchen, neededInDays: 30, items: [{ catalog: c.pot, quantity: 2 }, { catalog: c.tray, quantity: 100 }, { catalog: c.gas, quantity: 3 }] }, roles, 62);
    const poUpgradeA = sentOrder({ requisition: reqUpgrade, vendor: v.kitchen, lineIndexes: [0, 1], expectedInDays: 10 }, po, 58);
    sentOrder({ requisition: reqUpgrade, vendor: v.hardware, lineIndexes: [2], expectedInDays: 7, notes: 'Exchange of empty cylinders on delivery' }, po, 56);
    receiveRest(poUpgradeA, { receivedBy: nameOf(storeKeeper), deliveryNoteNo: `RKE-${ref()}` }, S, daysAgo(50, 12));
    // One bill for two orders.
    invoice(v.kitchen, { vendorInvoiceNo: `RKE-INV-${ref()}`, notes: 'Trays and pots, two orders', lines: [...due(poTrays), ...due(poUpgradeA)] }, Fi, daysAgo(48, 11));

    // Ordered: partly received; the bill is partly paid.
    const reqSchool = approvedRequisition({ title: 'Stationery for the school', requestedBy: nameOf(requester), requestedFor: 'Idreesia School', items: [{ catalog: c.paper, quantity: 40 }, { catalog: c.pens, quantity: 20 }, { catalog: c.register, quantity: 30 }] }, roles, 42);
    const poSchool = sentOrder({ requisition: reqSchool, vendor: v.stationery, discount: 1000, expectedInDays: 3 }, po, 40);
    receipt(poSchool, { lines: [[0, 25], [1, 20], [2, 28, 2, 'Two registers water-damaged']], receivedBy: nameOf(storeKeeper) }, S, daysAgo(35, 11));
    const invSchool = invoice(v.stationery, { vendorInvoiceNo: `SS-${ref()}`, lines: due(poSchool) }, Fi, daysAgo(34, 15));
    payment(v.stationery, { method: 'cheque', reference: `Cheque ${between(1000000, 9999999)}`, notes: 'First instalment', allocations: [[invSchool, 30000]] }, Fi, daysAgo(20, 12));

    // Ordered: sent, nothing received (a receipt was voided); a disputed bill
    // arrived before the goods. Late against its expected date.
    const reqLibrary = approvedRequisition({ title: 'Wiring for the library extension', requestedBy: nameOf(requester), requestedFor: 'Library', items: [{ catalog: c.wire, quantity: 4 }, { catalog: c.switchboard, quantity: 8 }, { catalog: c.bulb, quantity: 20 }] }, roles, 28);
    const poLibrary = sentOrder({ requisition: reqLibrary, vendor: v.electric, taxRate: 17, expectedInDays: 14 }, po, 26);
    const wrongReceipt = receipt(poLibrary, { lines: [[0, 4], [1, 8]], receivedBy: nameOf(storeKeeper), deliveryNoteNo: `MEH-${ref()}` }, S, daysAgo(16, 11));
    voidReceipt(wrongReceipt, 'Posted against the wrong order', S, daysAgo(15, 9));
    invoice(v.electric, { vendorInvoiceNo: `MEH-${ref()}`, notes: 'Vendor billed before delivering', lines: [[poLibrary, 0, 2]] }, Fi, daysAgo(12, 14));

    // Ordered: approved, not yet sent.
    const reqMonthly = approvedRequisition({ title: 'Groceries for the monthly langar', requestedBy: nameOf(requester), requestedFor: kitchen, neededInDays: 10, items: [{ catalog: c.rice, quantity: 200 }, { catalog: c.oil, quantity: 60 }, { catalog: c.sugar, quantity: 100 }, { catalog: c.daal, quantity: 80 }] }, roles, 14);
    sentOrder({ requisition: reqMonthly, vendor: v.grocer, expectedInDays: 5, deliveryAddress: kitchen }, po, 12, { send: false });

    // Ordered: from the selected of two quotes, awaiting approval.
    const reqCables = approvedRequisition({ title: 'Extension cables and switch boards', requestedBy: nameOf(requester), requestedFor: hall, items: [{ catalog: c.extension, quantity: 15 }, { catalog: c.switchboard, quantity: 12 }] }, roles, 10);
    const qCablesA = quote({ requisition: reqCables, vendor: v.electric, priceFactor: 0.92, validForDays: 15, reference: `MEH-Q-${ref()}` }, B, daysAgo(8, 11));
    quote({ requisition: reqCables, vendor: v.hardware, priceFactor: 1.05, validForDays: 7, reference: `PHS-Q-${ref()}` }, B, daysAgo(8, 15));
    const poCables = order({ quote: qCablesA, requisition: reqCables, taxRate: 17 }, B, daysAgo(6, 10));
    submitOrder(poCables, B, daysAgo(5, 10));

    // Ordered: a draft order the approver sent back.
    const reqCleaning = approvedRequisition({ title: 'Monthly cleaning supplies', requestedBy: nameOf(requester), requestedFor: hall, items: [{ catalog: c.cleaner, quantity: 10 }, { catalog: c.phenyl, quantity: 20 }, { catalog: c.mop, quantity: 8 }, { catalog: c.bags, quantity: 15 }] }, roles, 6);
    const poCleaning = order({ requisition: reqCleaning, vendor: v.cleaning, priceFactor: 1.12 }, B, daysAgo(4, 10));
    submitOrder(poCleaning, B, daysAgo(3, 10));
    returnOrder(poCleaning, 'Prices are higher than last month. Please confirm them with the vendor.', A, daysAgo(2, 11));

    // Approved, with three open quotes to compare and select from.
    const reqPots = approvedRequisition({ title: 'Cooking pots and trays for the langar', requestedBy: nameOf(requester), requestedFor: kitchen, neededInDays: 21, items: [{ catalog: c.pot, quantity: 4 }, { catalog: c.tray, quantity: 50 }] }, roles, 12);
    quote({ requisition: reqPots, vendor: v.kitchen, priceFactor: 0.98, validForDays: 30, reference: `RKE-Q-${ref()}` }, B, daysAgo(8, 12));
    quote({ requisition: reqPots, vendor: v.grocer, priceFactor: 1.08, validForDays: 15 }, B, daysAgo(7, 12));
    quote({ requisition: reqPots, vendor: v.hardware, priceFactor: 0.94, validForDays: 3, reference: `PHS-Q-${ref()}`, notes: 'Delivery in 3 weeks' }, B, daysAgo(6, 12));

    // Approved again: its only order was cancelled.
    const reqPaint = approvedRequisition({ title: 'Paint for the boundary wall', requestedBy: nameOf(requester), requestedFor: 'Boundary wall', items: [{ catalog: c.paint, quantity: 6 }, { catalog: c.brush, quantity: 12 }] }, roles, 34);
    const poPaint = sentOrder({ requisition: reqPaint, vendor: v.builders, expectedInDays: 7 }, po, 31, { send: false });
    cancelOrder(poPaint, B, daysAgo(27, 10));

    // Draft, submitted, rejected and cancelled requisitions.
    requisition({ title: 'Office stationery', requestedBy: nameOf(requester), requestedFor: 'Office', neededInDays: 10, items: [{ catalog: c.paper, quantity: 10 }, { catalog: c.pens, quantity: 5 }, { catalog: c.register, quantity: 8 }] }, R, daysAgo(2, 10));
    const reqHall = requisition({ title: 'Lights and fans for the new hall', purpose: 'The new hall is ready for its electrical fittings', requestedBy: nameOf(requester), requestedFor: hall, neededInDays: 20, items: [{ catalog: c.bulb, quantity: 40 }, { catalog: c.fan, quantity: 6 }, { catalog: c.switchboard, quantity: 10 }] }, R, daysAgo(5, 10));
    submitRequisition(reqHall, R, daysAgo(4, 10));
    const reqFans = requisition({ title: 'Ceiling fans for the guest rooms', requestedBy: nameOf(requester), requestedFor: 'Guest House', items: [{ catalog: c.fan, quantity: 12 }] }, R, daysAgo(22, 10));
    submitRequisition(reqFans, R, daysAgo(21, 10));
    rejectRequisition(reqFans, 'No budget left this quarter. Please raise it again next quarter.', A, daysAgo(19, 12));
    const reqChairs = requisition({ title: 'Plastic chairs for the courtyard', requestedBy: nameOf(requester), requestedFor: 'Courtyard', items: [{ catalog: c.chair, quantity: 100 }] }, R, daysAgo(45, 10));
    submitRequisition(reqChairs, R, daysAgo(44, 10));
    cancelRequisition(reqChairs, R, daysAgo(42, 10));

    // A price list not tied to any requisition.
    quote({ vendor: v.cleaning, reference: 'CCS monthly price list', validForDays: 30, notes: 'Monthly price list', items: [{ catalog: c.cleaner, quantity: 1 }, { catalog: c.phenyl, quantity: 1 }, { catalog: c.mop, quantity: 1 }, { catalog: c.bags, quantity: 1 }] }, B, daysAgo(15, 11));
  };

  const storeScenarios = () => {
    const v = V.result;
    const storeVendor = (store: StoreWithItems) => {
      if (/electric/i.test(store.name)) return v.electric;
      return /safai|clean/i.test(store.name) ? v.cleaning : v.grocer;
    };
    const storeRequisition = (store: StoreWithItems, title: string, count: number, by: string, at: Date, purpose?: string) =>
      requisition({ title, purpose, requestedBy: nameOf(storeKeeper), store, items: storeItems(store, count).map(s => ({ stock: s, quantity: between(2, 12) * 5 })) }, by, at);

    const [storeA, storeB] = stores;
    if (storeA) {
      const vendor = storeVendor(storeA);
      storeRequisition(storeA, `Restock for ${storeA.name}`, 3, S, daysAgo(1, 10));
      submitRequisition(storeRequisition(storeA, `Weekly top-up for ${storeA.name}`, 4, S, daysAgo(3, 10)), S, daysAgo(3, 12));
      const approvedOnly = storeRequisition(storeA, `Items running low in ${storeA.name}`, 3, S, daysAgo(7, 10));
      submitRequisition(approvedOnly, S, daysAgo(7, 11));
      approveRequisition(approvedOnly, A, daysAgo(6, 10));
      const rejected = storeRequisition(storeA, `Extra stock for ${storeA.name}`, 2, S, daysAgo(26, 10));
      submitRequisition(rejected, S, daysAgo(26, 11));
      rejectRequisition(rejected, 'Already in stock at the main store; ask them to transfer it.', A, daysAgo(25, 10));

      // Sent, late: the store can receive it.
      const reqSent = storeRequisition(storeA, `Monthly order for ${storeA.name}`, 4, S, daysAgo(20, 10));
      submitRequisition(reqSent, S, daysAgo(20, 11));
      approveRequisition(reqSent, A, daysAgo(19, 10));
      sentOrder({ requisition: reqSent, vendor, priceFactor: 1.02, expectedInDays: 10 }, po, 16);

      // Partly received by the store (stock goes up).
      const reqPartial = storeRequisition(storeA, `Bulk order for ${storeA.name}`, 4, S, daysAgo(42, 10));
      submitRequisition(reqPartial, S, daysAgo(42, 11));
      approveRequisition(reqPartial, A, daysAgo(41, 10));
      const poPartial = sentOrder({ requisition: reqPartial, vendor, expectedInDays: 7 }, po, 40);
      receiveHalf(poPartial, { receivedBy: nameOf(storeKeeper), deliveryNoteNo: `DN-${between(1000, 9999)}`, notes: 'Rest promised next week' }, S, daysAgo(30, 12));

      // Received in full by the store, billed and paid in cash.
      const reqDone = storeRequisition(storeA, `Quarterly order for ${storeA.name}`, 3, S, daysAgo(72, 10));
      submitRequisition(reqDone, S, daysAgo(72, 11));
      approveRequisition(reqDone, A, daysAgo(71, 10));
      const poDone = sentOrder({ requisition: reqDone, vendor, expectedInDays: 5 }, po, 68);
      receiveRest(poDone, { receivedBy: nameOf(storeKeeper), deliveryNoteNo: `DN-${between(1000, 9999)}` }, S, daysAgo(62, 11));
      const initials = vendor.name.split(/\s+/).map((w: string) => w[0]).join('').toUpperCase();
      const invStore = invoice(vendor, { vendorInvoiceNo: `${initials}-${between(3000, 9999)}`, lines: due(poDone) }, Fi, daysAgo(60, 12));
      payment(vendor, { method: 'cash', notes: `Paid at the counter for ${storeA.name}`, allocations: [[invStore, 'rest']] }, Fi, daysAgo(45, 13));
    }
    if (storeB) {
      const vendor = storeVendor(storeB);
      submitRequisition(storeRequisition(storeB, `Weekly top-up for ${storeB.name}`, 3, S, daysAgo(4, 10)), S, daysAgo(4, 12));
      const reqApproved = storeRequisition(storeB, `Monthly order for ${storeB.name}`, 3, S, daysAgo(10, 10));
      submitRequisition(reqApproved, S, daysAgo(10, 11));
      approveRequisition(reqApproved, A, daysAgo(9, 10));
      sentOrder({ requisition: reqApproved, vendor, expectedInDays: 7 }, po, 8, { send: false });
      const cancelled = storeRequisition(storeB, `Spare items for ${storeB.name}`, 2, S, daysAgo(50, 10));
      cancelRequisition(cancelled, S, daysAgo(49, 10));
    }
  };

  const pettyCashScenarios = () => {
    const h = H.result;
    const v = V.result;
    const office = funds.get(F.result.office._id)!;
    const langar = funds.get(F.result.langar._id)!;
    const cash = { custodian: R, approver: A };
    const present = (list: Array<Doc | null>) => list.filter(Boolean) as Doc[];

    // Office fund, in date order (the cash count depends on the balance at the time).
    const va = approvedVoucher(office, h.tea, { payee: 'Bismillah Tea Stall', purpose: 'Tea for the committee meetings', lines: [{ description: 'Tea (cups)', unit: 'cup', quantity: 130, unitPrice: 25 }] }, cash, 90);
    const vb = approvedVoucher(office, h.transport, { payee: 'Rickshaw / fuel', purpose: 'Trips to the bank and the market', lines: [{ description: 'Petrol', unit: 'litre', quantity: 16, unitPrice: 300 }] }, cash, 86);
    const vc = approvedVoucher(office, h.repairs, { vendor: v.hardware, purpose: 'Fix the office door and window latches', lines: [{ description: 'Door hinges', unit: 'pair', quantity: 4, unitPrice: 650 }, { description: 'Carpenter labour', unit: 'day', quantity: 2, unitPrice: 2400 }] }, cash, 80);
    const first = present([va, vb, vc]);
    if (first.length) approveReplenishment(replenishment(office, first, { notes: 'Top-up after the first quarter' }, R, daysAgo(75, 11)), Fi, daysAgo(72, 11));
    const vk = approvedVoucher(office, h.stationery, { vendor: v.stationery, lines: [{ description: 'Files and folders', unit: 'pack', quantity: 5, unitPrice: 370 }] }, cash, 60);
    if (vk) {
      const rejectedTopUp = replenishment(office, [vk], {}, R, daysAgo(57, 11));
      rejectReplenishment(rejectedTopUp, 'Attach the shop receipts first.', Fi, daysAgo(55, 11));
    }
    const vd = approvedVoucher(office, h.postage, { payee: 'TCS', purpose: 'Documents to Lahore and Karachi', lines: [{ description: 'Courier', unit: 'parcel', quantity: 3, unitPrice: 400 }] }, cash, 40);
    const ve = approvedVoucher(office, h.cleaning, { payee: 'Local market', lines: [{ description: 'Dusters and soap', unit: 'each', quantity: 1, unitPrice: 2150 }] }, cash, 30);
    const vg = approvedVoucher(office, h.transport, { payee: 'Rickshaw', lines: [{ description: 'Rickshaw fare', unit: 'trip', quantity: 3, unitPrice: 500 }] }, cash, 28);
    if (vg) voidVoucher(vg, 'Duplicate of an earlier voucher for the same trips', A, daysAgo(26, 10));
    const pending = present([vk, vd, ve]).filter(x => !x.replenishmentId);
    if (pending.length) replenishment(office, pending, { notes: 'Cash count was Rs 150 short; the custodian is checking.', shortBy: 150 }, R, daysAgo(20, 11));
    approvedVoucher(office, h.tea, { payee: 'Bismillah Tea Stall', lines: [{ description: 'Tea and biscuits for guests', unit: 'each', quantity: 1, unitPrice: 2900 }] }, cash, 12);
    const vh = voucher(office, h.repairs, { payee: 'Electrician', purpose: 'Rewire the office socket', lines: [{ description: 'Labour', unit: 'job', quantity: 1, unitPrice: 4200 }] }, R, daysAgo(7, 10));
    submitVoucher(vh, R, daysAgo(7, 11));
    rejectVoucher(vh, 'No receipt attached. Get one from the electrician.', A, daysAgo(5, 10));
    const vi = voucher(office, h.transport, { payee: 'Rickshaw', lines: [{ description: 'Rickshaw fare', unit: 'trip', quantity: 2, unitPrice: 475 }] }, R, daysAgo(3, 10));
    submitVoucher(vi, R, daysAgo(2, 10));
    voucher(office, h.tea, { purpose: 'Tea for Friday guests', lines: [{ description: 'Tea (cups)', unit: 'cup', quantity: 24, unitPrice: 25 }] }, R, daysAgo(1, 10));

    // Langar fund: one voucher brings goods into a store's stock.
    const storeA = stores[0];
    const stockLines = storeA ? storeItems(storeA, 2).map(s => ({ stock: s, quantity: between(2, 4), unitPrice: between(10, 20) * 10 })) : [];
    const vl = approvedVoucher(langar, h.kitchen, { payee: 'Sabzi Mandi', purpose: 'Vegetables and spices for Thursday langar', lines: [{ description: 'Vegetables', unit: 'kg', quantity: 20, unitPrice: 90 }, ...stockLines] }, cash, 50);
    const vm = approvedVoucher(langar, h.kitchen, { payee: 'Gas agency', lines: [{ description: 'Small cylinder refill', unit: 'cylinder', quantity: 1, unitPrice: 4500 }] }, cash, 20);
    const langarTopUp = present([vl, vm]).filter(x => !x.replenishmentId);
    if (langarTopUp.length) approveReplenishment(replenishment(langar, langarTopUp, {}, R, daysAgo(10, 11)), Fi, daysAgo(8, 11));
    const vn = voucher(langar, h.kitchen, { payee: 'Sabzi Mandi', lines: [{ description: 'Onions and tomatoes', unit: 'kg', quantity: 25, unitPrice: 120 }] }, R, daysAgo(4, 10));
    submitVoucher(vn, R, daysAgo(3, 10));
    voucher(langar, h.cleaning, { lines: [{ description: 'Dishwashing liquid', unit: 'bottle', quantity: 6, unitPrice: 350 }] }, R, daysAgo(2, 10));
  };

  // ---- One replay of the scenarios for each 30 days of the range -------------
  const dates = calendarDates(input.fromDate, input.toDate);
  const windows: string[][] = [];
  for (let end = dates.length; end > 0; end -= WINDOW_DAYS) windows.unshift(dates.slice(Math.max(0, end - WINDOW_DAYS), end));
  for (const window of windows) {
    windowEnd = window[window.length - 1];
    scale = window.length / SCENARIO_SPAN_DAYS;
    if (run.requisitions) requisitionScenarios();
    if (run.store) storeScenarios();
    if (run.pettyCash) pettyCashScenarios();
  }

  // ---- Catalog prices remembered from approved orders ---------------------------
  const catalogUpdates = new Map<string, { lastUnitPrice: number; lastVendorId: string }>();
  docs.orders
    .filter(o => o.approvedAt)
    .sort((a, b) => a.approvedAt - b.approvedAt)
    .forEach(o =>
      o.lines.forEach((l: Doc) => {
        if (l.internalCatalogId) catalogUpdates.set(l.internalCatalogId, { lastUnitPrice: l.unitPrice, lastVendorId: o.vendorId });
      })
    );

  // ---- Writing -------------------------------------------------------------------
  await runInTransaction(async () => {
    // Numbers each kind of document in date order, from the module's counters.
    for (const [kind, type] of Object.entries(NUMBER_PREFIX)) {
      const dateOf = (d: Doc) => (kind === 'vouchers' ? d.voucherDate : d.createdAt) as Date;
      const sorted = [...docs[kind as SampleKind]].sort((a, b) => dateOf(a).getTime() - dateOf(b).getTime());
      for (const doc of sorted) {
        const year = dateOf(doc).getFullYear();
        const result = (await PurchasingCounters.rawCollection().findOneAndUpdate(
          { type, year },
          { $inc: { seq: 1 }, $setOnInsert: { _id: `${type}-${year}` } },
          { upsert: true, returnDocument: 'after' }
        )) as Doc | null;
        const counter = (result?.value ?? result) as Doc;
        doc.number = `${type}-${year}-${String(counter.seq).padStart(4, '0')}`;
      }
    }

    for (const kind of SAMPLE_KINDS) {
      if (docs[kind].length) await COLLECTIONS[kind].rawCollection().insertMany(docs[kind]);
    }
    const logs = auditLogs.map(({ values, ...log }) => ({
      _id: docId(),
      ...log,
      ...(values ? { auditValues: typeof values === 'function' ? values() : values } : {}),
    }));
    if (logs.length) await AuditLogs.rawCollection().insertMany(logs);
    for (const [stockItemId, quantity] of stockChanges) {
      if (quantity) await StockItems.rawCollection().updateOne({ _id: stockItemId }, { $inc: { currentStockLevel: quantity } });
    }
    for (const fundId of fundsTouched) {
      const f = funds.get(fundId)!;
      await PurchasingPettyCashFunds.rawCollection().updateOne(
        { _id: fundId },
        { $set: { balance: f.balance, updatedAt: f.updatedAt, updatedBy: f.updatedBy }, $inc: { version: 1 } }
      );
    }
    for (const [catalogId, fields] of catalogUpdates) {
      await PurchasingCatalogItems.rawCollection().updateOne({ _id: catalogId }, { $set: fields });
    }
    summary.add('Audit log entries', logs.length);
  });

  SAMPLE_KINDS.forEach(kind => {
    if (docs[kind].length) summary.add(KIND_LABELS[kind], docs[kind].length);
  });
  const stockChanged = [...stockChanges.values()].filter(Boolean).length;
  if (stockChanged) summary.add('Store items restocked', stockChanged);
  summary.message(`Replayed the scenarios ${windows.length} time${windows.length === 1 ? '' : 's'} across the range.`);
  if (unpaidVouchers) {
    summary.message(`${unpaidVouchers} voucher${unpaidVouchers === 1 ? ' was' : 's were'} left waiting for approval because the fund was out of cash.`);
  }
  return summary.result();
}
