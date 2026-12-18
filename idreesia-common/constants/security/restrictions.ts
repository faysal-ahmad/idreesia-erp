/*
 * The ban / watch list: people who may not come in (banned) or who are let
 * in but watched. Booths and visitor registration warn when someone on it
 * turns up; the guard decides, and a card issued anyway is recorded. It is
 * kept apart from the security server's face-recognition profiles.
 */

export const SecurityRestrictionType = {
  BANNED: 'banned',
  WATCH: 'watch',
} as const;
export type SecurityRestrictionTypeValue =
  (typeof SecurityRestrictionType)[keyof typeof SecurityRestrictionType];
export const SECURITY_RESTRICTION_TYPES = Object.values(SecurityRestrictionType);
export const SecurityRestrictionTypeNames: Record<SecurityRestrictionTypeValue, string> = {
  banned: 'Banned',
  watch: 'Watch',
};
export const SecurityRestrictionTypeColors: Record<SecurityRestrictionTypeValue, string> = {
  banned: 'red',
  watch: 'gold',
};

/** Where the restriction applies. */
export const SecurityRestrictionScope = {
  ALL_PREMISES: 'all-premises',
  EVENTS_ONLY: 'events-only',
} as const;
export type SecurityRestrictionScopeValue =
  (typeof SecurityRestrictionScope)[keyof typeof SecurityRestrictionScope];
export const SECURITY_RESTRICTION_SCOPES = Object.values(SecurityRestrictionScope);
export const SecurityRestrictionScopeNames: Record<SecurityRestrictionScopeValue, string> = {
  'all-premises': 'All premises',
  'events-only': 'Events only',
};

/** What is stored: a restriction stays active until it is lifted. */
export const SecurityRestrictionStatus = {
  ACTIVE: 'active',
  LIFTED: 'lifted',
} as const;
export const SECURITY_RESTRICTION_STATUSES = Object.values(SecurityRestrictionStatus);

/**
 * Where a restriction stands today: an active one is upcoming before it
 * takes effect and expired after its end date.
 */
export const SecurityRestrictionState = {
  UPCOMING: 'upcoming',
  ACTIVE: 'active',
  EXPIRED: 'expired',
  LIFTED: 'lifted',
} as const;
export type SecurityRestrictionStateValue =
  (typeof SecurityRestrictionState)[keyof typeof SecurityRestrictionState];
export const SECURITY_RESTRICTION_STATES = Object.values(SecurityRestrictionState);
export const SecurityRestrictionStateNames: Record<SecurityRestrictionStateValue, string> = {
  upcoming: 'Upcoming',
  active: 'Active',
  expired: 'Expired',
  lifted: 'Lifted',
};
export const SecurityRestrictionStateColors: Record<SecurityRestrictionStateValue, string> = {
  upcoming: 'blue',
  active: 'red',
  expired: 'default',
  lifted: 'green',
};

/** How a restriction matched the person being checked. */
export const SecurityRestrictionMatch = {
  PERSON: 'person',
  CNIC: 'cnic',
  PHONE: 'phone',
} as const;
export type SecurityRestrictionMatchValue =
  (typeof SecurityRestrictionMatch)[keyof typeof SecurityRestrictionMatch];
export const SecurityRestrictionMatchNames: Record<SecurityRestrictionMatchValue, string> = {
  person: 'Same person on record',
  cnic: 'Same CNIC',
  phone: 'Same phone number',
};

/** The kinds of card whose issue is recorded against a matching restriction. */
export const SecurityRestrictionCardKind = {
  NIGHT_STAY: 'night-stay',
  BAGGAGE: 'baggage',
  PARKING: 'parking',
} as const;
export type SecurityRestrictionCardKindValue =
  (typeof SecurityRestrictionCardKind)[keyof typeof SecurityRestrictionCardKind];
export const SecurityRestrictionCardKindNames: Record<SecurityRestrictionCardKindValue, string> = {
  'night-stay': 'Night stay card',
  baggage: 'Baggage card',
  parking: 'Parking card',
};

/** The audit operation written when a card is issued to someone on the list. */
export const SECURITY_RESTRICTION_OVERRIDE_OPERATION = 'card-issued-despite-restriction';
