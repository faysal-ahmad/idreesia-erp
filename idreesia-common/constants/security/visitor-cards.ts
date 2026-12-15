/** The two kinds of card Security prints for a visitor against something it stores. */
export const VisitorCardTypes = {
  BAGGAGE: 'baggage',
  PARKING: 'parking',
} as const;

export type VisitorCardTypeValue = (typeof VisitorCardTypes)[keyof typeof VisitorCardTypes];

/**
 * A card is out until it is returned; it never expires on its own. One
 * issued by mistake is cancelled instead, and stays in the history as such.
 */
export const VisitorCardStatus = {
  ISSUED: 'issued',
  RETURNED: 'returned',
  CANCELLED: 'cancelled',
} as const;

export type VisitorCardStatusValue = (typeof VisitorCardStatus)[keyof typeof VisitorCardStatus];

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

/** Vehicles that carry a registration number (optional on the card). */
export const RegisteredVehicleTypes: readonly string[] = [
  VehicleTypes.MOTORCYCLE,
  VehicleTypes.CAR,
];
