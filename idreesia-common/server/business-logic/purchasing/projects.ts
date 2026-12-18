import {
  InvoiceStatus,
  OrderStatus,
  PaymentStatus,
  ProjectStatus,
  RequisitionStatus,
  type ProjectStatusValue,
} from 'meteor/idreesia-common/constants/purchasing';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import {
  PurchasingInvoices,
  PurchasingOrders,
  PurchasingPayments,
  PurchasingProjects,
  PurchasingQuotes,
  PurchasingReceipts,
  PurchasingRequisitions,
  type PurchasingInvoiceDocument,
  type PurchasingOrderDocument,
  type PurchasingPaymentDocument,
  type PurchasingProjectDocument,
  type PurchasingQuoteDocument,
  type PurchasingReceiptDocument,
  type PurchasingRequisitionDocument,
} from 'meteor/idreesia-common/server/collections/purchasing';
import { escapeRegExp } from 'meteor/idreesia-common/utilities/lodash';

import { purchasingError } from './errors';
import {
  EntityType,
  OperationType,
  audit,
  cleanText,
  pageWindow,
  requireNonNegative,
  requireText,
  roundMoney,
  totalsOf,
  updateIfUnchanged,
  type ActingUser,
  type Page,
  type PageOptions,
} from './internal';

export interface ProjectValues {
  name: string;
  description?: string | null;
  budget?: number | null;
  startDate?: Date | null;
  endDate?: Date | null;
}

export interface ListProjectsOptions extends PageOptions {
  search?: string;
  status?: ProjectStatusValue;
}

const optionalFields = ['description', 'budget', 'startDate', 'endDate'] as const;

function normalize(values: ProjectValues) {
  const startDate = values.startDate ?? undefined;
  const endDate = values.endDate ?? undefined;
  if (startDate && endDate && endDate < startDate) {
    throw purchasingError('BAD_USER_INPUT', 'The end date must not be before the start date.');
  }
  return {
    name: requireText(values.name, 'The project name'),
    description: cleanText(values.description),
    budget:
      values.budget != null ? roundMoney(requireNonNegative(values.budget, 'The budget')) : undefined,
    startDate,
    endDate,
  };
}

async function assertNameFree(name: string, exceptId?: string) {
  const existing = await PurchasingProjects.findOneAsync({
    name: { $regex: new RegExp(`^${escapeRegExp(name)}$`, 'i') },
    ...(exceptId ? { _id: { $ne: exceptId } } : {}),
  });
  if (existing) {
    throw purchasingError('CONFLICT', 'A project with this name already exists.');
  }
}

export async function getProject(_id: string): Promise<PurchasingProjectDocument> {
  const project = await PurchasingProjects.findOneAsync({ _id: { $eq: _id } });
  if (!project) throw purchasingError('NOT_FOUND', 'Project not found.');
  return project;
}

/** A project a requisition is about to be put in: it must still be active. */
export async function getActiveProject(_id: string): Promise<PurchasingProjectDocument> {
  const project = await getProject(_id);
  if (project.status !== ProjectStatus.ACTIVE) {
    throw purchasingError('BAD_USER_INPUT', 'This project is closed and takes no new requisitions.');
  }
  return project;
}

export async function createProject(
  values: ProjectValues,
  user: ActingUser
): Promise<PurchasingProjectDocument> {
  const data = normalize(values);
  return runInTransaction(async () => {
    await assertNameFree(data.name);
    const now = new Date();
    const clean = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined));
    const _id = await PurchasingProjects.insertAsync({
      ...(clean as typeof data),
      status: ProjectStatus.ACTIVE,
      version: 1,
      createdAt: now,
      createdBy: user._id,
      updatedAt: now,
      updatedBy: user._id,
    });
    await audit(EntityType.PURCHASING_PROJECT, _id, OperationType.CREATE, clean, user);
    return getProject(_id);
  });
}

/** Optional fields left out are cleared. */
export async function updateProject(
  _id: string,
  version: number,
  values: ProjectValues,
  user: ActingUser
): Promise<PurchasingProjectDocument> {
  const data = normalize(values);
  return runInTransaction(async () => {
    const existing = await getProject(_id);
    await assertNameFree(data.name, _id);
    const set: Record<string, unknown> = { name: data.name };
    const unset: string[] = [];
    optionalFields.forEach((field) => {
      if (data[field] !== undefined) set[field] = data[field];
      else unset.push(field);
    });
    await updateIfUnchanged(PurchasingProjects, _id, version, set, user, unset);
    await audit(EntityType.PURCHASING_PROJECT, _id, OperationType.UPDATE, set, user, existing);
    return getProject(_id);
  });
}

/** Closes a project (it keeps its requisitions but takes no new ones) or reopens it. */
export async function setProjectStatus(
  _id: string,
  status: ProjectStatusValue,
  user: ActingUser
): Promise<PurchasingProjectDocument> {
  if (status !== ProjectStatus.ACTIVE && status !== ProjectStatus.CLOSED) {
    throw purchasingError('BAD_USER_INPUT', 'Unknown project status.');
  }
  return runInTransaction(async () => {
    const existing = await getProject(_id);
    if (existing.status === status) return existing;
    await updateIfUnchanged(PurchasingProjects, _id, existing.version, { status }, user);
    await audit(EntityType.PURCHASING_PROJECT, _id, OperationType.UPDATE, { status }, user, existing);
    return getProject(_id);
  });
}

/** Only a project with no requisitions can be deleted; otherwise close it. */
export async function deleteProject(_id: string, user: ActingUser): Promise<void> {
  await runInTransaction(async () => {
    const existing = await getProject(_id);
    const used = await PurchasingRequisitions.find({ projectId: { $eq: _id } }).countAsync();
    if (used > 0) {
      throw purchasingError('CONFLICT', 'This project has requisitions. Remove them first, or close the project instead.');
    }
    await PurchasingProjects.removeAsync({ _id: { $eq: _id } });
    await audit(EntityType.PURCHASING_PROJECT, _id, OperationType.DELETE, { name: existing.name }, user);
  });
}

export async function listProjects({
  search,
  status,
  ...paging
}: ListProjectsOptions = {}): Promise<Page<PurchasingProjectDocument>> {
  const selector: Record<string, unknown> = {};
  const text = search?.trim();
  if (text) selector.name = new RegExp(escapeRegExp(text), 'i');
  if (status) selector.status = status;
  const { skip, limit } = pageWindow(paging);
  const [totalResults, data] = await Promise.all([
    PurchasingProjects.find(selector).countAsync(),
    PurchasingProjects.find(selector, { sort: { createdAt: -1 }, skip, limit }).fetchAsync(),
  ]);
  return { totalResults, data };
}

/**
 * Projects by name, for pickers: the active ones (what a requisition can be
 * put in), or with includeClosed every project (for filters).
 */
export async function listProjectOptions({ includeClosed = false } = {}): Promise<PurchasingProjectDocument[]> {
  return PurchasingProjects.find(includeClosed ? {} : { status: ProjectStatus.ACTIVE }, {
    sort: { status: 1, name: 1 },
  }).fetchAsync();
}

/**
 * Puts a requisition in a project, moves it to another, or (with no project)
 * takes it out. Works in any requisition status: a project only groups
 * documents for reporting. A closed project takes no new requisitions.
 */
export async function setRequisitionProject(
  requisitionId: string,
  projectId: string | null | undefined,
  user: ActingUser
): Promise<PurchasingRequisitionDocument> {
  const target = cleanText(projectId);
  return runInTransaction(async () => {
    const existing = await PurchasingRequisitions.findOneAsync({ _id: { $eq: requisitionId } });
    if (!existing) throw purchasingError('NOT_FOUND', 'Requisition not found.');
    if ((existing.projectId ?? undefined) === target) return existing;
    if (target) await getActiveProject(target);
    const now = new Date();
    await PurchasingRequisitions.updateAsync(
      { _id: { $eq: requisitionId } },
      target
        ? { $set: { projectId: target, updatedAt: now, updatedBy: user._id }, $inc: { version: 1 } }
        : { $set: { updatedAt: now, updatedBy: user._id }, $unset: { projectId: '' }, $inc: { version: 1 } }
    );
    await audit(
      EntityType.PURCHASING_REQUISITION,
      requisitionId,
      OperationType.UPDATE,
      { projectId: target ?? null },
      user,
      existing
    );
    const updated = await PurchasingRequisitions.findOneAsync({ _id: { $eq: requisitionId } });
    return updated!;
  });
}

// ---------------------------------------------------------------------------
// Figures
// ---------------------------------------------------------------------------

/**
 * Only requisitions carry a project. Everything else is found through them:
 * quotes and orders by requisition, receipts by order, invoice lines by
 * order, payments by the invoices they pay. An invoice can bill orders of
 * several projects, so a project gets only its own lines' share of it, and
 * that same share of what was paid on it.
 */
interface ProjectInvoice {
  invoice: PurchasingInvoiceDocument;
  /** The part of the invoice total billed for the project's orders. */
  projectTotal: number;
  /** The same part of what was paid on the invoice. */
  projectPaid: number;
}

interface ProjectPayment {
  payment: PurchasingPaymentDocument;
  /** The part of the payment that went to the project's share of invoices. */
  projectAmount: number;
}

interface ProjectData {
  requisitions: PurchasingRequisitionDocument[];
  quotes: PurchasingQuoteDocument[];
  orders: PurchasingOrderDocument[];
  receipts: PurchasingReceiptDocument[];
  invoices: ProjectInvoice[];
  payments: ProjectPayment[];
}

/** The project's part of an invoice: the lines billed against its orders. */
function projectShareOfInvoice(invoice: PurchasingInvoiceDocument, orderIds: Set<string>) {
  const legacyInProject =
    (!!invoice.orderId && orderIds.has(invoice.orderId)) ||
    (invoice.orderIds ?? []).some((id) => orderIds.has(id));
  const lines = invoice.lines.filter((line) =>
    line.orderId ? orderIds.has(line.orderId) : legacyInProject
  );
  if (lines.length === invoice.lines.length) return { total: invoice.total, ratio: 1 };
  const { total } = totalsOf(lines);
  return { total, ratio: invoice.total > 0 ? total / invoice.total : 0 };
}

async function loadProjectData(projectId: string): Promise<ProjectData> {
  const requisitions = await PurchasingRequisitions.find(
    { projectId: { $eq: projectId } },
    { sort: { createdAt: -1 } }
  ).fetchAsync();
  const requisitionIds = requisitions.map((r) => r._id);
  if (!requisitionIds.length) {
    return { requisitions, quotes: [], orders: [], receipts: [], invoices: [], payments: [] };
  }

  const [quotes, orders] = await Promise.all([
    PurchasingQuotes.find({ requisitionId: { $in: requisitionIds } }, { sort: { quoteDate: -1 } }).fetchAsync(),
    PurchasingOrders.find({ requisitionId: { $in: requisitionIds } }, { sort: { orderDate: -1 } }).fetchAsync(),
  ]);
  const orderIdList = orders.map((o) => o._id);
  const orderIds = new Set(orderIdList);

  const [receipts, invoiceDocs] = await Promise.all([
    PurchasingReceipts.find({ orderId: { $in: orderIdList } }, { sort: { receivedDate: -1 } }).fetchAsync(),
    PurchasingInvoices.find(
      {
        // orderIds lists every order an invoice's lines bill; legacy invoices have orderId.
        $or: [{ orderIds: { $in: orderIdList } }, { orderId: { $in: orderIdList } }],
      },
      { sort: { invoiceDate: -1 } }
    ).fetchAsync(),
  ]);

  const ratioByInvoice = new Map<string, number>();
  const invoices: ProjectInvoice[] = [];
  invoiceDocs.forEach((invoice) => {
    const share = projectShareOfInvoice(invoice, orderIds);
    if (share.total <= 0 && share.ratio <= 0) return;
    ratioByInvoice.set(invoice._id, share.ratio);
    invoices.push({
      invoice,
      projectTotal: roundMoney(share.total),
      projectPaid: roundMoney(invoice.paidAmount * share.ratio),
    });
  });

  const paymentDocs = invoices.length
    ? await PurchasingPayments.find(
        { 'allocations.invoiceId': { $in: [...ratioByInvoice.keys()] } },
        { sort: { paymentDate: -1 } }
      ).fetchAsync()
    : [];
  const payments = paymentDocs.map((payment) => ({
    payment,
    projectAmount: roundMoney(
      payment.allocations.reduce(
        (sum, a) => sum + a.amount * (ratioByInvoice.get(a.invoiceId) ?? 0),
        0
      )
    ),
  }));

  return { requisitions, quotes, orders, receipts, invoices, payments };
}

export interface ProjectVendorSpending {
  vendorId: string;
  ordered: number;
  invoiced: number;
  paid: number;
}

export interface ProjectSummary {
  requisitionCount: number;
  orderCount: number;
  estimated: number;
  ordered: number;
  received: number;
  invoiced: number;
  paid: number;
  outstanding: number;
  budget?: number;
  budgetRemaining?: number;
}

const NOT_ESTIMATED: string[] = [RequisitionStatus.CANCELLED, RequisitionStatus.REJECTED];
const NOT_ORDERED: string[] = [OrderStatus.DRAFT, OrderStatus.CANCELLED];

function summarize(project: PurchasingProjectDocument, data: ProjectData) {
  const vendors = new Map<string, ProjectVendorSpending>();
  const vendor = (vendorId: string) => {
    if (!vendors.has(vendorId)) vendors.set(vendorId, { vendorId, ordered: 0, invoiced: 0, paid: 0 });
    return vendors.get(vendorId)!;
  };

  const estimated = data.requisitions
    .filter((r) => !NOT_ESTIMATED.includes(r.status))
    .reduce((sum, r) => sum + r.estimatedTotal, 0);

  let ordered = 0;
  let received = 0;
  const liveOrders = data.orders.filter((o) => !NOT_ORDERED.includes(o.status));
  liveOrders.forEach((order) => {
    ordered += order.total;
    vendor(order.vendorId).ordered += order.total;
    received += totalsOf(
      order.lines.map((l) => ({ quantity: l.receivedQuantity, unitPrice: l.unitPrice, taxRate: l.taxRate }))
    ).total;
  });

  let invoiced = 0;
  let paid = 0;
  data.invoices
    .filter(({ invoice }) => invoice.status !== InvoiceStatus.VOIDED)
    .forEach(({ invoice, projectTotal, projectPaid }) => {
      invoiced += projectTotal;
      paid += projectPaid;
      vendor(invoice.vendorId).invoiced += projectTotal;
      vendor(invoice.vendorId).paid += projectPaid;
    });

  const summary: ProjectSummary = {
    requisitionCount: data.requisitions.length,
    orderCount: liveOrders.length,
    estimated: roundMoney(estimated),
    ordered: roundMoney(ordered),
    received: roundMoney(received),
    invoiced: roundMoney(invoiced),
    paid: roundMoney(paid),
    outstanding: roundMoney(invoiced - paid),
    ...(project.budget != null
      ? { budget: project.budget, budgetRemaining: roundMoney(project.budget - ordered) }
      : {}),
  };
  const vendorSpending = [...vendors.values()]
    .map((v) => ({
      ...v,
      ordered: roundMoney(v.ordered),
      invoiced: roundMoney(v.invoiced),
      paid: roundMoney(v.paid),
    }))
    .sort((a, b) => b.ordered - a.ordered);
  return { summary, vendorSpending };
}

/** The project's headline figures. */
export async function projectSummary(projectId: string): Promise<ProjectSummary> {
  const project = await getProject(projectId);
  return summarize(project, await loadProjectData(projectId)).summary;
}

/** Everything the project dashboard shows. Voided payments are listed but count nothing. */
export async function projectDashboard(projectId: string) {
  const project = await getProject(projectId);
  const data = await loadProjectData(projectId);
  const { summary, vendorSpending } = summarize(project, data);
  return {
    project,
    summary,
    vendorSpending,
    ...data,
    payments: data.payments.map((p) =>
      p.payment.status === PaymentStatus.VOIDED ? { ...p, projectAmount: 0 } : p
    ),
  };
}
