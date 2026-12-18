import { describe, expect, it } from 'vitest';

import { PurchasingInvoices } from 'meteor/idreesia-common/server/collections/purchasing';

import {
  approveOrder,
  approveRequisition,
  cancelOrder,
  createInvoice,
  createOrderFromRequisition,
  createProject,
  createRequisition,
  createVendor,
  deleteProject,
  getOrder,
  getProject,
  getRequisition,
  listProjectOptions,
  listRequisitions,
  postPayment,
  postReceipt,
  projectDashboard,
  projectSummary,
  setProjectStatus,
  setRequisitionProject,
  submitOrder,
  submitRequisition,
  updateOrder,
  updateProject,
  updateRequisition,
  voidInvoice,
  voidPayment,
} from './index';

const user = { _id: 'u1' };
const today = new Date(2030, 0, 10);

const newProject = (name: string, extra: Record<string, unknown> = {}) =>
  createProject({ name, ...extra }, user);

interface Line {
  description: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  taxRate?: number;
}

/** An approved requisition in the project, an approved order from it, fully received. */
const receivedOrderIn = async (projectId: string | undefined, vendorId: string, line: Line) => {
  const requisition = await createRequisition(
    {
      title: `For ${line.description}`,
      projectId,
      lines: [{ description: line.description, unit: line.unit, quantity: line.quantity, estimatedUnitPrice: line.unitPrice }],
    },
    user
  );
  await submitRequisition(requisition._id, user);
  await approveRequisition(requisition._id, user);
  let order = await createOrderFromRequisition(requisition._id, vendorId, user);
  if (line.taxRate) {
    order = await updateOrder(
      order._id,
      order.version,
      { vendorId, orderDate: order.orderDate, lines: order.lines.map((l) => ({ ...l, taxRate: line.taxRate })) },
      user
    );
  }
  await submitOrder(order._id, user);
  await approveOrder(order._id, user);
  await postReceipt(
    { orderId: order._id, receivedDate: today, lines: [{ orderLineId: order.lines[0]._id, receivedQuantity: line.quantity }] },
    user
  );
  return { requisition, order: await getOrder(order._id) };
};

const invoiceLine = (order: Awaited<ReturnType<typeof getOrder>>) => {
  const line = order.lines[0];
  return {
    orderId: order._id,
    orderLineId: line._id,
    description: line.description,
    unit: line.unit,
    quantity: line.quantity,
    unitPrice: line.unitPrice,
    taxRate: line.taxRate,
  };
};

const PAPER = { description: 'Paper', unit: 'ream', quantity: 10, unitPrice: 100, taxRate: 10 }; // 1100
const PENS = { description: 'Pens', unit: 'box', quantity: 5, unitPrice: 50 }; // 250

describe('projects', () => {
  it('creates, edits, closes, reopens and deletes a project', async () => {
    const project = await newProject('  New  Hall ', { budget: 5000, description: 'The new hall' });
    expect(project).toMatchObject({ name: 'New Hall', budget: 5000, status: 'active', version: 1 });

    await expect(newProject('new hall')).rejects.toMatchObject({ extensions: { code: 'CONFLICT' } });
    await expect(
      newProject('Dates', { startDate: new Date(2030, 1, 1), endDate: new Date(2030, 0, 1) })
    ).rejects.toMatchObject({ extensions: { code: 'BAD_USER_INPUT' } });

    // Optional fields left out are cleared.
    const updated = await updateProject(project._id, 1, { name: 'New Hall', startDate: today }, user);
    expect(updated.budget).toBeUndefined();
    expect(updated.description).toBeUndefined();
    expect(updated.startDate).toEqual(today);
    await expect(updateProject(project._id, 1, { name: 'Stale' }, user)).rejects.toMatchObject({
      extensions: { code: 'CONFLICT' },
    });

    expect((await setProjectStatus(project._id, 'closed', user)).status).toBe('closed');
    expect((await listProjectOptions()).map((p) => p._id)).not.toContain(project._id);
    expect((await listProjectOptions({ includeClosed: true })).map((p) => p._id)).toContain(project._id);
    expect((await setProjectStatus(project._id, 'active', user)).status).toBe('active');

    await deleteProject(project._id, user);
    await expect(getProject(project._id)).rejects.toMatchObject({ extensions: { code: 'NOT_FOUND' } });
  });

  it('takes no new requisitions when closed, and cannot be deleted while it has any', async () => {
    const project = await newProject('Closed Project');
    const requisition = await createRequisition(
      { title: 'In it', projectId: project._id, lines: [{ description: 'A', unit: 'pc', quantity: 1 }] },
      user
    );
    await expect(deleteProject(project._id, user)).rejects.toMatchObject({ extensions: { code: 'CONFLICT' } });

    await setProjectStatus(project._id, 'closed', user);
    await expect(
      createRequisition({ title: 'Late', projectId: project._id, lines: [{ description: 'A', unit: 'pc', quantity: 1 }] }, user)
    ).rejects.toMatchObject({ extensions: { code: 'BAD_USER_INPUT' } });
    const other = await createRequisition({ title: 'Other', lines: [{ description: 'A', unit: 'pc', quantity: 1 }] }, user);
    await expect(setRequisitionProject(other._id, project._id, user)).rejects.toMatchObject({
      extensions: { code: 'BAD_USER_INPUT' },
    });

    // A draft already in the closed project can still be saved.
    const saved = await updateRequisition(
      requisition._id,
      requisition.version,
      { title: 'Still in it', projectId: project._id, lines: [{ description: 'A', unit: 'pc', quantity: 2 }] },
      user
    );
    expect(saved.projectId).toBe(project._id);

    await setRequisitionProject(requisition._id, null, user);
    await deleteProject(project._id, user);
  });

  it('keeps the project on a requisition update that leaves it out, and clears it on null', async () => {
    const project = await newProject('Keep Project');
    const requisition = await createRequisition(
      { title: 'Keep', projectId: project._id, lines: [{ description: 'A', unit: 'pc', quantity: 1 }] },
      user
    );
    const kept = await updateRequisition(
      requisition._id,
      requisition.version,
      { title: 'Keep 2', lines: [{ description: 'A', unit: 'pc', quantity: 1 }] },
      user
    );
    expect(kept.projectId).toBe(project._id);
    expect((await listRequisitions({ projectId: project._id })).data.map((r) => r._id)).toEqual([requisition._id]);

    const cleared = await updateRequisition(
      requisition._id,
      kept.version,
      { title: 'Keep 3', projectId: null, lines: [{ description: 'A', unit: 'pc', quantity: 1 }] },
      user
    );
    expect(cleared.projectId).toBeUndefined();
    expect((await listRequisitions({ projectId: project._id })).totalResults).toBe(0);
  });

  it('splits an invoice and its payments between the projects whose orders it bills', async () => {
    const vendor = await createVendor({ name: 'Split Co' }, user);
    const hall = await newProject('Hall', { budget: 1000 });
    const kitchen = await newProject('Kitchen');
    const { order: paper } = await receivedOrderIn(hall._id, vendor._id, PAPER);
    const { order: pens } = await receivedOrderIn(kitchen._id, vendor._id, PENS);

    const invoice = await createInvoice(
      { vendorId: vendor._id, vendorInvoiceNo: 'S-1', invoiceDate: today, lines: [invoiceLine(paper), invoiceLine(pens)] },
      user
    );
    expect(invoice.total).toBe(1350);
    await postPayment(
      { vendorId: vendor._id, paymentDate: today, method: 'cash', allocations: [{ invoiceId: invoice._id, amount: 675 }] },
      user
    );

    expect(await projectSummary(hall._id)).toEqual({
      requisitionCount: 1,
      orderCount: 1,
      estimated: 1000,
      ordered: 1100,
      received: 1100,
      invoiced: 1100,
      paid: 550,
      outstanding: 550,
      budget: 1000,
      budgetRemaining: -100,
    });
    expect(await projectSummary(kitchen._id)).toMatchObject({ ordered: 250, invoiced: 250, paid: 125, outstanding: 125 });

    const dashboard = await projectDashboard(hall._id);
    expect(dashboard.invoices).toHaveLength(1);
    expect(dashboard.invoices[0]).toMatchObject({ projectTotal: 1100, projectPaid: 550 });
    expect(dashboard.payments[0].projectAmount).toBe(550);
    expect(dashboard.receipts).toHaveLength(1);
    expect(dashboard.vendorSpending).toEqual([{ vendorId: vendor._id, ordered: 1100, invoiced: 1100, paid: 550 }]);
  });

  it('leaves out voided invoices and payments, and cancelled orders', async () => {
    const vendor = await createVendor({ name: 'Void Co' }, user);
    const project = await newProject('Voids');
    const { order } = await receivedOrderIn(project._id, vendor._id, PENS);
    const invoice = await createInvoice(
      { vendorId: vendor._id, vendorInvoiceNo: 'V-1', invoiceDate: today, lines: [invoiceLine(order)] },
      user
    );
    const payment = await postPayment(
      { vendorId: vendor._id, paymentDate: today, method: 'cash', allocations: [{ invoiceId: invoice._id, amount: 100 }] },
      user
    );
    expect(await projectSummary(project._id)).toMatchObject({ invoiced: 250, paid: 100 });

    await voidPayment(payment._id, 'Bounced', user);
    expect(await projectSummary(project._id)).toMatchObject({ invoiced: 250, paid: 0, outstanding: 250 });
    expect((await projectDashboard(project._id)).payments[0].projectAmount).toBe(0);

    await voidInvoice(invoice._id, user);
    expect(await projectSummary(project._id)).toMatchObject({ invoiced: 0, paid: 0 });

    const requisition = await createRequisition(
      { title: 'Cancelled', projectId: project._id, lines: [{ description: 'A', unit: 'pc', quantity: 1, estimatedUnitPrice: 10 }] },
      user
    );
    await submitRequisition(requisition._id, user);
    await approveRequisition(requisition._id, user);
    const cancelled = await createOrderFromRequisition(requisition._id, vendor._id, user);
    await cancelOrder(cancelled._id, user);
    expect(await projectSummary(project._id)).toMatchObject({ orderCount: 1, ordered: 250 });
  });

  it('counts a legacy invoice (no order on its lines) in full for its order', async () => {
    const vendor = await createVendor({ name: 'Legacy Co' }, user);
    const project = await newProject('Legacy');
    const { order } = await receivedOrderIn(project._id, vendor._id, PENS);
    await (PurchasingInvoices as any).rawCollection().insertOne({
      _id: 'legacy-invoice',
      number: 'INV-OLD',
      vendorInvoiceNo: 'OLD-1',
      vendorId: vendor._id,
      orderId: order._id,
      invoiceDate: today,
      dueDate: today,
      lines: [{ _id: 'l1', description: 'Pens', unit: 'box', quantity: 5, unitPrice: 50, taxRate: 0 }],
      subtotal: 250,
      taxTotal: 0,
      total: 250,
      paidAmount: 50,
      status: 'partially-paid',
      isDisputed: false,
    });
    expect(await projectSummary(project._id)).toMatchObject({ invoiced: 250, paid: 50 });
  });

  it('moves every downstream figure with the requisition', async () => {
    const vendor = await createVendor({ name: 'Move Co' }, user);
    const from = await newProject('From');
    const to = await newProject('To');
    const { requisition, order } = await receivedOrderIn(from._id, vendor._id, PAPER);
    await createInvoice(
      { vendorId: vendor._id, vendorInvoiceNo: 'M-1', invoiceDate: today, lines: [invoiceLine(order)] },
      user
    );
    expect(await projectSummary(from._id)).toMatchObject({ ordered: 1100, invoiced: 1100 });

    // Works on an ordered (here closed, as it is fully received) requisition.
    expect((await getRequisition(requisition._id)).status).toBe('closed');
    await setRequisitionProject(requisition._id, to._id, user);
    expect(await projectSummary(from._id)).toMatchObject({ requisitionCount: 0, ordered: 0, invoiced: 0 });
    expect(await projectSummary(to._id)).toMatchObject({ requisitionCount: 1, ordered: 1100, invoiced: 1100 });

    await setRequisitionProject(requisition._id, null, user);
    expect((await getRequisition(requisition._id)).projectId).toBeUndefined();
    expect(await projectSummary(to._id)).toMatchObject({ requisitionCount: 0, ordered: 0 });
  });
});
