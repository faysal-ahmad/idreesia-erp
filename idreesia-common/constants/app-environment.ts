// The environments the mobile app can be switched to after login, by name.
// A user's appEnvironment (Admin → Users) holds one of these; no value means
// production, the default. The mobile app keeps the URLs for each name in
// idreesia-mobile/imports/startup/environments.ts, and only connects to those.
export const AppEnvironment = {
  // The test environment app-store reviewers use.
  STAGING: 'staging',
} as const;

export type AppEnvironmentValue = (typeof AppEnvironment)[keyof typeof AppEnvironment];

export const AppEnvironmentValues: readonly AppEnvironmentValue[] = Object.values(AppEnvironment);

// Meteor.Error code (error.error) of a login refused because the account
// belongs to another environment. error.details holds that environment's
// name, so the mobile app can switch there and log in again.
export const WRONG_ENVIRONMENT_ERROR = 'wrong-environment';

export const isAppEnvironment = (value: unknown): value is AppEnvironmentValue =>
  typeof value === 'string' && (AppEnvironmentValues as readonly string[]).includes(value);
