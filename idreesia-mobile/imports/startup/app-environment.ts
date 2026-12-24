import { Meteor } from 'meteor/meteor';
import {
  isAppEnvironment,
  type AppEnvironmentValue,
} from 'meteor/idreesia-common/constants';

import { APP_ENVIRONMENTS } from './environments';

// The environment this device is on: null for production (the Meteor
// settings), or the name of one in environments.ts. Kept in localStorage, so
// it survives restarts and hot code push. It is set when a user marked for
// another environment logs in, and cleared only by logging out
// (ui/auth/accounts.ts). Change it through switchAppEnvironment in
// backend.ts, which also reconnects.

const STORAGE_KEY = 'app-environment';

const trimTrailingSlash = (value: string): string => value.replace(/\/+$/, '');

const readStored = (): AppEnvironmentValue | null => {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return isAppEnvironment(value) ? value : null;
  } catch {
    return null;
  }
};

let current: AppEnvironmentValue | null = readStored();

export const getAppEnvironment = (): AppEnvironmentValue | null => current;

export const storeAppEnvironment = (environment: AppEnvironmentValue | null) => {
  current = environment;
  try {
    if (environment) window.localStorage.setItem(STORAGE_KEY, environment);
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Without localStorage the choice lasts until the app restarts.
  }
};

/** Whether the app has URLs for the environment (environments.ts). */
export const isAppEnvironmentConfigured = (environment: AppEnvironmentValue) =>
  !!APP_ENVIRONMENTS[environment].backendUrl;

/** The ERP backend of the current environment. */
export const getBackendUrl = (): string => {
  const url = current
    ? APP_ENVIRONMENTS[current].backendUrl
    : Meteor.settings.public?.backendUrl ||
      globalThis.__meteor_runtime_config__?.DDP_DEFAULT_CONNECTION_URL;
  return trimTrailingSlash(url || '');
};

/** Rocket.Chat of the current environment. */
export const getChatUrl = (): string => {
  const url = current
    ? APP_ENVIRONMENTS[current].rocketChatUrl
    : Meteor.settings.public?.rocketChatUrl;
  return trimTrailingSlash(url || '');
};
