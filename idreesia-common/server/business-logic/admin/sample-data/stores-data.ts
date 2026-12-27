/*
 * The tables the Stores sample data is made from: a store's items, where its
 * goods go, its vendors, and which vendor and locations go with each
 * category.
 */

/**
 * [name, company, unit, unit price, starting level, minimum level,
 *  most issued at once, usual purchase quantity, details]
 */
export type ItemRow = [
  string,
  string | undefined,
  string,
  number,
  number,
  number,
  number,
  number,
  string?,
];

export const ITEMS: Record<string, ItemRow[]> = {
  Groceries: [
    ['Basmati Rice', 'Guard', 'kg', 320, 400, 100, 40, 300],
    ['Sugar', undefined, 'kg', 165, 250, 80, 25, 200],
    ['Masoor Daal', undefined, 'kg', 290, 120, 40, 15, 100],
    ['Chana Daal', undefined, 'kg', 260, 100, 40, 15, 100],
    ['Flour (Atta)', 'Sunridge', 'kg', 120, 500, 150, 50, 400],
    ['Cooking Oil', 'Dalda', 'l', 540, 150, 50, 20, 120],
    ['Ghee', 'Dalda', 'kg', 560, 80, 30, 10, 60],
    ['Tea Leaves', 'Tapal Danedar', 'kg', 1650, 30, 10, 3, 25],
    ['Salt', 'National', 'kg', 60, 60, 20, 5, 50],
    ['Milk Powder', 'Nido', 'lbs', 1100, 40, 15, 5, 40],
  ],
  Spices: [
    ['Red Chilli Powder', 'Shan', 'kg', 900, 20, 5, 2, 15],
    ['Turmeric Powder', 'National', 'kg', 700, 15, 5, 2, 10],
    ['Coriander Powder', undefined, 'kg', 600, 15, 5, 2, 10],
    ['Garam Masala', 'National', 'kg', 1800, 8, 3, 1, 6],
    ['Cumin Seeds', undefined, 'kg', 1600, 10, 3, 1, 8],
  ],
  Utensils: [
    ['Steel Cooking Pot 40L', undefined, 'quantity', 9500, 6, 2, 2, 2, 'Heavy base, with lid'],
    ['Copper Deg (100 kg)', undefined, 'quantity', 45000, 3, 1, 1, 1],
    ['Steel Ladle', undefined, 'quantity', 450, 25, 10, 5, 15],
    ['Steel Plate', undefined, 'quantity', 220, 400, 150, 60, 200],
    ['Steel Glass', undefined, 'quantity', 150, 400, 150, 60, 200],
    ['Water Jug', undefined, 'quantity', 600, 40, 15, 8, 20],
    ['Serving Tray', undefined, 'quantity', 650, 60, 20, 10, 30],
    ['Kitchen Knife Set', 'Kiam', 'quantity', 1200, 8, 3, 2, 4],
  ],
  Crockery: [
    ['Ceramic Tea Cup', undefined, 'quantity', 180, 200, 60, 30, 100],
    ['Tea Saucer', undefined, 'quantity', 120, 200, 60, 30, 100],
    ['Dinner Plate', 'Sonex', 'quantity', 350, 150, 50, 25, 80],
    ['Thermos Flask', undefined, 'quantity', 2200, 12, 4, 3, 6],
  ],
  Cleaning: [
    ['Floor Cleaner 5L', 'Finis', 'quantity', 1350, 20, 8, 4, 15],
    ['Phenyl', undefined, 'l', 220, 60, 20, 8, 40],
    ['Dishwashing Liquid', 'Lemon Max', 'l', 480, 40, 15, 6, 30],
    ['Washing Powder', 'Surf Excel', 'kg', 650, 30, 10, 4, 25],
    ['Mop with Stick', undefined, 'quantity', 750, 15, 5, 3, 10],
    ['Broom', undefined, 'quantity', 250, 25, 10, 4, 15],
    ['Garbage Bags (pack)', undefined, 'quantity', 420, 40, 15, 6, 30],
    ['Toilet Brush', undefined, 'quantity', 300, 15, 5, 3, 10],
    ['Tissue Roll', 'Rose Petal', 'quantity', 90, 120, 40, 20, 100],
  ],
  Electrical: [
    ['LED Bulb 18W', 'Philips', 'quantity', 450, 60, 20, 10, 40],
    ['LED Tube Light 20W', 'Philips', 'quantity', 900, 30, 10, 5, 20],
    ['Electric Wire 7/29', 'Fast Cables', 'm', 160, 300, 100, 40, 270, 'Sold by the metre'],
    ['Switch', 'Clipsal', 'quantity', 120, 80, 25, 10, 50],
    ['Socket', 'Clipsal', 'quantity', 150, 60, 20, 8, 40],
    ['Extension Cable 5m', undefined, 'quantity', 900, 15, 5, 3, 10],
    ['Ceiling Fan 56"', 'Pak Fan', 'quantity', 9800, 6, 2, 2, 4],
    ['Battery AA', 'Duracell', 'quantity', 120, 80, 30, 12, 60],
  ],
  Stationery: [
    ['A4 Paper (ream)', 'Double A', 'quantity', 1450, 40, 15, 5, 30],
    ['Ballpoint Pens (box)', 'Dollar', 'quantity', 600, 20, 8, 3, 15],
    ['Register (Large)', undefined, 'quantity', 350, 40, 15, 6, 30],
    ['Stapler', 'Kangaro', 'quantity', 650, 10, 4, 2, 6],
    ['Permanent Marker', 'Dollar', 'quantity', 120, 50, 20, 8, 40],
    ['File Folder', undefined, 'quantity', 80, 100, 30, 15, 80],
  ],
  Hardware: [
    ['PVC Pipe 1"', undefined, 'ft', 45, 400, 100, 60, 300],
    ['Water Tap', 'Master', 'quantity', 1200, 12, 4, 2, 8],
    ['Nails (assorted)', undefined, 'kg', 400, 20, 5, 2, 15],
    ['Paint Brush 4"', undefined, 'quantity', 250, 20, 6, 4, 15],
    ['Nylon Rope', undefined, 'm', 35, 300, 100, 30, 200],
    ['Padlock', 'Union', 'quantity', 850, 15, 5, 2, 10],
  ],
};

/** Where goods are issued to: [name, description, children]. */
export type LocationRow = [string, string?, LocationRow[]?];

export const LOCATIONS: LocationRow[] = [
  ['Langar Hall', 'Kitchen and dining for the langar', [['Kitchen'], ['Serving Area'], ['Dish Washing']]],
  ['Main Office', undefined, [['Accounts'], ['Reception'], ['Record Room']]],
  ['Guest House', undefined, [['Guest Rooms'], ['Washrooms']]],
  ['Mosque', undefined, []],
  ['Library', undefined, []],
  ['Maintenance Workshop', 'Electrical and plumbing repairs', []],
];

/** [name, contact person, contact number, address, notes] */
export const VENDORS: Array<[string, string, string, string, string | undefined]> = [
  ['Al-Madina Traders', 'Haji Abdul Rasheed', '0300-6301122', 'Ghalla Mandi, Multan', 'Groceries and spices in bulk'],
  ['Rehman Kitchen Equipment', 'Abdul Rehman', '0313-6550909', 'Chowk Shaheedan, Multan', undefined],
  ['Multan Electric House', 'Muhammad Imran', '0301-7445566', 'Hussain Agahi Bazaar, Multan', undefined],
  ['Crescent Cleaning Supplies', 'Asif Mehmood', '0321-6987001', 'Bosan Road, Multan', 'Delivers on Mondays'],
  ['Shah Stationers', 'Syed Kashif Shah', '0345-7012233', 'Kutchery Road, Multan', 'Cash only'],
  ['Pak Hardware & Sanitary', 'Rana Shahid', '0333-6123987', 'Vehari Road, Multan', undefined],
];

/** Which vendor usually supplies each category. */
export const CATEGORY_VENDOR: Record<string, string> = {
  Groceries: 'Al-Madina Traders',
  Spices: 'Al-Madina Traders',
  Utensils: 'Rehman Kitchen Equipment',
  Crockery: 'Rehman Kitchen Equipment',
  Cleaning: 'Crescent Cleaning Supplies',
  Electrical: 'Multan Electric House',
  Stationery: 'Shah Stationers',
  Hardware: 'Pak Hardware & Sanitary',
};

/** Which locations each category is usually issued to. */
export const CATEGORY_LOCATIONS: Record<string, string[]> = {
  Groceries: ['Kitchen'],
  Spices: ['Kitchen'],
  Utensils: ['Kitchen', 'Serving Area'],
  Crockery: ['Serving Area', 'Guest Rooms', 'Main Office'],
  Cleaning: ['Dish Washing', 'Washrooms', 'Mosque', 'Guest House', 'Main Office'],
  Electrical: ['Maintenance Workshop', 'Library', 'Mosque', 'Guest Rooms'],
  Stationery: ['Accounts', 'Reception', 'Record Room', 'Library'],
  Hardware: ['Maintenance Workshop', 'Washrooms'],
};

export const ADJUSTMENT_OUT_REASONS = [
  'Damaged in storage',
  'Expired',
  'Count was lower than the books at verification',
  'Broken while unloading',
];
export const ADJUSTMENT_IN_REASONS = [
  'Found during the stock count',
  'Count was higher than the books at verification',
];

/** What the transactional data needs to know about a sample item, by name. */
export interface ItemProfile {
  category: string;
  price: number;
  min: number;
  issueMax: number;
  buyQuantity: number;
}

export const ITEM_PROFILES = new Map<string, ItemProfile>(
  Object.entries(ITEMS).flatMap(([category, rows]) =>
    rows.map(([name, , , price, , min, issueMax, buyQuantity]) => [
      name,
      { category, price, min, issueMax, buyQuantity },
    ])
  )
);
