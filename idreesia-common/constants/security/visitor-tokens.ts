/** The two kinds of token Security hands out against something it stores. */
export const VisitorTokenTypes = {
  BAG: 'bag',
  PARKING: 'parking',
} as const;

export type VisitorTokenTypeValue =
  (typeof VisitorTokenTypes)[keyof typeof VisitorTokenTypes];

/**
 * A token is out until it is returned; it never expires on its own. One
 * issued by mistake is cancelled instead, and stays in the history as such.
 */
export const VisitorTokenStatus = {
  ISSUED: 'issued',
  RETURNED: 'returned',
  CANCELLED: 'cancelled',
} as const;

export type VisitorTokenStatusValue =
  (typeof VisitorTokenStatus)[keyof typeof VisitorTokenStatus];

export const VehicleTypes = {
  BICYCLE: 'bicycle',
  MOTORCYCLE: 'motorcycle',
  CAR: 'car',
} as const;

export type VehicleTypeValue = (typeof VehicleTypes)[keyof typeof VehicleTypes];

export const VehicleTypeNames: Record<VehicleTypeValue, string> = {
  [VehicleTypes.BICYCLE]: 'Bicycle',
  [VehicleTypes.MOTORCYCLE]: 'Motorcycle',
  [VehicleTypes.CAR]: 'Car',
};

/** Vehicles that carry a registration number (optional on the token). */
export const RegisteredVehicleTypes: readonly string[] = [
  VehicleTypes.MOTORCYCLE,
  VehicleTypes.CAR,
];

/**
 * Token numbers are free text. They are stored trimmed and upper-cased so
 * "b-12 " and "B-12" are the same physical token.
 */
export const normalizeTokenNumber = (tokenNumber: string) =>
  tokenNumber.trim().toUpperCase();
