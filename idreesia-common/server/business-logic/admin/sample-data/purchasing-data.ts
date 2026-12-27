/*
 * The Purchasing setup the sample data is made from: vendors, catalog items,
 * petty cash expense heads and funds. Base data creates them; transactional
 * data finds them again by name, by the keys used here.
 */

export interface VendorSpec {
  name: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  address?: string;
  taxId?: string;
  paymentTermsDays?: number;
  bank?: [string, string];
  notes?: string;
  inactive?: boolean;
}

export const VENDOR_SPECS: Record<string, VendorSpec> = {
  grocer: { name: 'Al-Madina Traders', contactPerson: 'Haji Abdul Rasheed', phone: '0300-6301122', email: 'almadina.traders@example.com', address: 'Shop 14, Ghalla Mandi, Multan', taxId: '3520145-7', paymentTermsDays: 30, bank: ['Meezan Bank', 'Al-Madina Traders'], notes: 'Rice, oil, sugar and daal in bulk. Delivers free inside the city.' },
  electric: { name: 'Multan Electric House', contactPerson: 'Muhammad Imran', phone: '0301-7445566', email: 'sales@multanelectric.example.com', address: 'Hussain Agahi Bazaar, Multan', taxId: '4110278-2', paymentTermsDays: 15, bank: ['Habib Bank Limited', 'Multan Electric House'] },
  hardware: { name: 'Pak Hardware & Sanitary', contactPerson: 'Rana Shahid', phone: '0333-6123987', address: 'Vehari Road, Multan', taxId: '2987431-5', paymentTermsDays: 30, bank: ['United Bank Limited', 'Pak Hardware and Sanitary'] },
  stationery: { name: 'Shah Stationers', contactPerson: 'Syed Kashif Shah', phone: '0345-7012233', email: 'shahstationers@example.com', address: 'Kutchery Road, Multan', paymentTermsDays: 0, notes: 'Cash on delivery only.' },
  cleaning: { name: 'Crescent Cleaning Supplies', contactPerson: 'Asif Mehmood', phone: '0321-6987001', address: 'Bosan Road, Multan', taxId: '5012876-1', paymentTermsDays: 15, bank: ['Bank Alfalah', 'Crescent Cleaning Supplies'] },
  builders: { name: 'Faisal Builders Mart', contactPerson: 'Faisal Nadeem', phone: '0302-7334455', email: 'info@faisalbuilders.example.com', address: 'Northern Bypass, Multan', taxId: '3761209-4', paymentTermsDays: 45, bank: ['MCB Bank', 'Faisal Builders Mart'] },
  kitchen: { name: 'Rehman Kitchen Equipment', contactPerson: 'Abdul Rehman', phone: '0313-6550909', address: 'Chowk Shaheedan, Multan', taxId: '4450981-3', paymentTermsDays: 30, bank: ['Allied Bank', 'Rehman Kitchen Equipment'] },
  old: { name: 'Gulshan General Store', contactPerson: 'Ghulam Abbas', phone: '0300-6009988', address: 'Gulgasht Colony, Multan', paymentTermsDays: 7, notes: 'Closed down; kept for the old records.', inactive: true },
};

/** [name, unit, category, company, default unit price, description, inactive] */
export type CatalogSpec = [string, string, string, string | undefined, number, string?, boolean?];

export const CATALOG_SPECS: Record<string, CatalogSpec> = {
  rice: ['Basmati Rice', 'kg', 'Groceries', 'Guard', 320],
  oil: ['Cooking Oil', 'litre', 'Groceries', 'Dalda', 540],
  sugar: ['Sugar', 'kg', 'Groceries', undefined, 165],
  daal: ['Masoor Daal', 'kg', 'Groceries', undefined, 290],
  tea: ['Tea Leaves', 'kg', 'Groceries', 'Tapal Danedar', 1650],
  pot: ['Steel Cooking Pot 40L', 'unit', 'Kitchen', undefined, 9500, 'Heavy base, with lid'],
  tray: ['Serving Tray', 'unit', 'Kitchen', undefined, 650],
  gas: ['Gas Cylinder Refill (45 kg)', 'cylinder', 'Kitchen', undefined, 12500],
  bulb: ['LED Bulb 18W', 'unit', 'Electrical', 'Philips', 450],
  fan: ['Ceiling Fan 56"', 'unit', 'Electrical', 'Pak Fan', 9800],
  wire: ['Electric Wire 7/29', 'roll', 'Electrical', 'Fast Cables', 14500, '90 metre roll'],
  switchboard: ['Switch Board 6-Gang', 'unit', 'Electrical', undefined, 380],
  extension: ['Extension Cable 5m', 'unit', 'Electrical', undefined, 900],
  cleaner: ['Floor Cleaner 5L', 'can', 'Cleaning', 'Finis', 1350],
  phenyl: ['Phenyl', 'litre', 'Cleaning', undefined, 220],
  mop: ['Mop with Stick', 'unit', 'Cleaning', undefined, 750],
  bags: ['Garbage Bags (Large)', 'pack', 'Cleaning', undefined, 420],
  paper: ['A4 Paper', 'ream', 'Stationery', 'Double A', 1450],
  pens: ['Ballpoint Pens', 'box', 'Stationery', 'Dollar', 600, 'Box of 50'],
  register: ['Register (Large)', 'unit', 'Stationery', undefined, 350],
  paint: ['Weathershield Paint 16L', 'drum', 'Hardware', 'ICI Dulux', 18500],
  brush: ['Paint Brush 4"', 'unit', 'Hardware', undefined, 250],
  tap: ['Water Tap', 'unit', 'Hardware', 'Master', 1200],
  pipe: ['PVC Pipe 1"', 'length', 'Hardware', undefined, 850, '20 ft length'],
  chair: ['Plastic Chair', 'unit', 'Furniture', 'Boss', 2400],
  tube: ['Tube Light 40W', 'unit', 'Electrical', 'Philips', 300, undefined, true],
  carbon: ['Carbon Paper', 'pack', 'Stationery', undefined, 180, undefined, true],
};

/** [name, description, inactive] */
export const EXPENSE_HEAD_SPECS: Record<string, [string, string | undefined, boolean?]> = {
  tea: ['Tea & Refreshments', 'Tea, milk and snacks for guests and meetings'],
  transport: ['Transport & Fuel', 'Rickshaw fares, fuel for errands'],
  stationery: ['Stationery', undefined],
  repairs: ['Minor Repairs', 'Small repairs that do not need a purchase order'],
  cleaning: ['Cleaning Supplies', undefined],
  postage: ['Postage & Courier', undefined],
  kitchen: ['Kitchen & Langar', 'Vegetables, spices and small kitchen items'],
  misc: ['Miscellaneous', 'Replaced by the specific heads', true],
};

export interface FundSpec {
  name: string;
  floatAmount: number;
  perTransactionLimit?: number;
  notes?: string;
  inactive?: boolean;
  /** Which custodian: the first or second person found. */
  custodian: 0 | 1;
}

export const FUND_SPECS: Record<string, FundSpec> = {
  office: { name: 'Main Office Petty Cash', floatAmount: 50000, perTransactionLimit: 10000, notes: 'Kept in the office safe', custodian: 0 },
  langar: { name: 'Langar Kitchen Petty Cash', floatAmount: 25000, perTransactionLimit: 5000, custodian: 1 },
  site: { name: 'Old Building Site Petty Cash', floatAmount: 10000, notes: 'Construction finished; fund closed.', inactive: true, custodian: 0 },
};

export const PurchasingEntityType = {
  VENDOR: 'purchasing-vendor',
  CATALOG_ITEM: 'purchasing-catalog-item',
  REQUISITION: 'purchasing-requisition',
  QUOTE: 'purchasing-quote',
  ORDER: 'purchasing-order',
  RECEIPT: 'purchasing-receipt',
  INVOICE: 'purchasing-invoice',
  PAYMENT: 'purchasing-payment',
  FUND: 'purchasing-petty-cash-fund',
  EXPENSE_HEAD: 'purchasing-petty-cash-expense-head',
  VOUCHER: 'purchasing-petty-cash-voucher',
  REPLENISHMENT: 'purchasing-petty-cash-replenishment',
} as const;

/** The users that act in the sample documents, as roles. */
export async function loadPurchasingActors(
  findUsers: () => Promise<Array<{ _id: string; username?: string; displayName?: string; personId?: string; permissions?: string[] }>>,
  actingUserId: string
) {
  const users = await findUsers();
  // Users that already work in Purchasing come first; the acting user is always one of them.
  const hasPurchasing = (u: { permissions?: string[] }) =>
    (u.permissions ?? []).some(p => String(p).startsWith('purchasing-'));
  users.sort((a, b) => Number(hasPurchasing(b)) - Number(hasPurchasing(a)));
  if (!users.some(u => u._id === actingUserId)) users.unshift({ _id: actingUserId });
  const pick = (i: number) => users[i % users.length];
  return {
    users,
    actors: {
      requester: pick(0),
      approver: pick(1),
      buyer: pick(2),
      storeKeeper: pick(3),
      finance: pick(4),
    },
  };
}

export const nameOf = (user: { displayName?: string; username?: string }) =>
  user.displayName || user.username || 'Unknown';
