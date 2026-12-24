import type { AppEnvironmentValue } from 'meteor/idreesia-common/constants';

// The servers the mobile app can be switched to after login, by name.
//
// Production is not listed here: when no environment is stored on the device
// (every normal user, and local development), the app uses
// Meteor.settings.public as before. The store builds get those settings from
// the CI release workflow (.github/workflows/release.yml), and local runs from
// settings.sample.json / settings.device.json.
//
// A user whose appEnvironment is set in the production database (Admin →
// Users → Environment) is moved to that environment when they log
// in, and stays there until they log out. The server only ever sends the name
// (idreesia-common/constants/app-environment.ts); the app connects only to the
// URLs listed here. Every name needs an entry, or this file won't compile.

export interface EnvironmentUrls {
  /** The ERP (idreesia-web): DDP for accounts and /graphql for data. */
  backendUrl: string;
  /** Rocket.Chat, used by the public chat page. */
  rocketChatUrl: string;
}

export const APP_ENVIRONMENTS: Record<AppEnvironmentValue, EnvironmentUrls> = {
  /** The test environment app-store reviewers use. */
  staging: {
    backendUrl: '',
    rocketChatUrl: '',
  },
};
