/**
 * What a security booth hands out. A booth issues one kind only, set when the
 * booth is created and never changed afterwards.
 */
export const SecurityBoothTypes = {
  NIGHT_STAY_CARD: 'night-stay-card',
  BAGGAGE_TOKEN: 'baggage-token',
  PARKING_TOKEN: 'parking-token',
} as const;

export type SecurityBoothTypeValue =
  (typeof SecurityBoothTypes)[keyof typeof SecurityBoothTypes];

export const SecurityBoothTypeNames: Record<SecurityBoothTypeValue, string> = {
  [SecurityBoothTypes.NIGHT_STAY_CARD]: 'Night Stay Card',
  [SecurityBoothTypes.BAGGAGE_TOKEN]: 'Baggage Token',
  [SecurityBoothTypes.PARKING_TOKEN]: 'Parking Token',
};
