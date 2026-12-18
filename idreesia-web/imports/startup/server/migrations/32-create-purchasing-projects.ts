import { Migrations } from 'meteor/quave:migrations';

import {
  PurchasingPayments,
  PurchasingProjects,
  PurchasingRequisitions,
} from 'meteor/idreesia-common/server/collections/purchasing';

const CASE_INSENSITIVE = { locale: 'en', strength: 2 } as const;

Migrations.add({
  version: 32,
  name: 'Create the Purchasing project indexes',
  async up() {
    const projects = PurchasingProjects.rawCollection();
    await projects.createIndex({ name: 1 }, { unique: true, collation: CASE_INSENSITIVE });
    await projects.createIndex({ status: 1, name: 1 });

    await PurchasingRequisitions.rawCollection().createIndex({ projectId: 1, createdAt: -1 }, { sparse: true });
    // A project's payments are found through the invoices they pay.
    await PurchasingPayments.rawCollection().createIndex({ 'allocations.invoiceId': 1 });
  },
});
