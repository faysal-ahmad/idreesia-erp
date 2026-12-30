import { Accounts } from 'meteor/accounts-base';
import { Meteor } from 'meteor/meteor';
import {
  isAppEnvironment,
  TrustedDeviceErrorCode,
  WRONG_ENVIRONMENT_ERROR,
  type AppEnvironmentValue,
} from 'meteor/idreesia-common/constants';

import {
  getAppEnvironment,
  isAppEnvironmentConfigured,
} from '/imports/startup/app-environment';
import {
  getBackendAccounts,
  getBackendConnection,
  switchAppEnvironment,
} from '/imports/startup/backend';
import { apolloClient } from '/imports/startup/apollo-client';
import { clearPersistedCache } from '/imports/startup/apollo-persist';

import { clearOfflineFiles } from '../offline';
import { describeError } from '../utilities/describe-error';
import { setEnvironmentSwitchState } from './environment-switch';

// Promise wrappers for the account operations the mobile app performs against
// the backend connection. accounts-password only wires loginWithPassword,
// changePassword and forgotPassword to the default connection, so these
// mirror its client code (packages/accounts-password/password_client.js)
// against the backend's accounts client instead.

const requireAccounts = () => {
  const accounts = getBackendAccounts();
  if (!accounts) {
    throw new Error('The backend URL is not configured.');
  }
  return accounts;
};

const toPromise = (
  run: (callback: (error?: Meteor.Error | Error | null, result?: unknown) => void) => void
) =>
  new Promise<unknown>((resolve, reject) => {
    run((error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });

export const SERVER_UNAVAILABLE_MESSAGE =
  'The server is not available right now. Please check your internet connection and try again in a moment.';

const CONNECT_WAIT_MS = 8000;

/**
 * DDP never fails a call while the server is unreachable: it queues it and
 * keeps retrying, so a login would spin forever. Waits briefly for the
 * connection and throws a readable error if it doesn't come up.
 */
const ensureServerReachable = async () => {
  const connection = getBackendConnection();
  if (!connection || connection.status().connected) return;

  connection.reconnect();
  const deadline = Date.now() + CONNECT_WAIT_MS;
  while (Date.now() < deadline) {
    await new Promise(resolve => {
      setTimeout(resolve, 250);
    });
    if (connection.status().connected) return;
  }
  throw new Error(SERVER_UNAVAILABLE_MESSAGE);
};

/** A user-readable message for the error (see describeError), or the fallback. */
export const getErrorMessage = (error: unknown, fallback: string): string =>
  describeError(error) ?? fallback;

/**
 * The Meteor.Error code (`error.error`) of a failed account call, e.g. one of
 * TwoFactorErrorCode. The reason text for login errors is deliberately vague,
 * so screens branch on this instead.
 */
export const getErrorCode = (error: unknown): string | undefined => {
  const code = (error as { error?: unknown } | null)?.error;
  return typeof code === 'string' ? code : undefined;
};

const callLogin = async (methodArgument: Record<string, unknown>) => {
  const accounts = requireAccounts();
  await ensureServerReachable();
  await toPromise((callback) =>
    accounts.callLoginMethod({
      methodArguments: [methodArgument],
      userCallback: callback,
    })
  );
};

const passwordLoginArgument = (userNameOrEmail: string, password: string, code?: string) => {
  const trimmed = userNameOrEmail.trim();
  return {
    user: trimmed.includes('@') ? { email: trimmed } : { username: trimmed },
    password: Accounts._hashPassword(password),
    ...(code ? { code: code.trim() } : {}),
  };
};

/** Nothing of this user may stay on the device for the next one. */
const clearLocalData = async () => {
  await apolloClient.clearStore();
  await clearPersistedCache();
  await clearOfflineFiles();
};

/** Ends the session on the current backend, and what it left on the device. */
const endSession = async () => {
  const accounts = requireAccounts();
  await toPromise((callback) => accounts.logout(callback));
  await clearLocalData();
};

/**
 * The environment named by a login the server refused because the account
 * belongs elsewhere (WRONG_ENVIRONMENT_ERROR; the server's account-lock.ts),
 * or null for any other outcome. A name this version of the app doesn't know,
 * or has no URLs for, is an error: the user is never left on production.
 */
const environmentFromRefusal = (error: unknown): AppEnvironmentValue | null => {
  const { error: code, details } = (error ?? {}) as { error?: unknown; details?: unknown };
  if (code !== WRONG_ENVIRONMENT_ERROR) return null;
  if (!isAppEnvironment(details) || !isAppEnvironmentConfigured(details)) {
    throw new Error(
      'Your account uses an environment this version of the app cannot open. Please update the app.'
    );
  }
  return details;
};

/**
 * Logs in. Production refuses an account marked for another environment (an
 * app-store reviewer on the test environment) and names that environment: the
 * app then switches there and runs `continueThere` to log in again. This only
 * happens on production; once the device is on another environment it stays
 * there until the user logs out, whatever happens to a login.
 */
const loginAndSwitchEnvironment = async (
  login: () => Promise<void>,
  continueThere: () => Promise<void>
) => {
  try {
    await login();
  } catch (error) {
    const environment = getAppEnvironment() ? null : environmentFromRefusal(error);
    if (!environment) throw error;

    setEnvironmentSwitchState('switching');
    try {
      switchAppEnvironment(environment);
      await continueThere();
    } finally {
      setEnvironmentSwitchState('idle');
    }
  }
};

/**
 * Logs in with either an email address or a username, like the web app. For
 * an account with two-factor authentication on, the first attempt fails with
 * TwoFactorErrorCode.CODE_REQUIRED; call again with the authenticator code.
 *
 * A user marked for the test environment is moved there and logged in again
 * with the same user name and password, which their account has on both.
 * If that second login fails, the app stays on the test environment and the
 * error is thrown like any failed login.
 */
export const loginWithPassword = async (
  userNameOrEmail: string,
  password: string,
  code?: string
) => {
  const argument = passwordLoginArgument(userNameOrEmail, password, code);
  await loginAndSwitchEnvironment(
    () => callLogin(argument),
    () => callLogin(argument)
  );
};

/**
 * Logs in a device that was trusted for PIN login: its id and secret from
 * the device store, plus the PIN. Fails with TrustedDeviceErrorCode.INVALID_PIN
 * for a wrong PIN, or DEVICE_NOT_TRUSTED once the server no longer trusts
 * the device (removed, expired, revoked, or the password changed).
 *
 * A user marked for the test environment is moved there, but a PIN has no
 * password to log in again with, and the device isn't trusted there: this
 * fails with DEVICE_NOT_TRUSTED, so the screen asks for the password.
 */
export const loginWithTrustedDevice = async (
  device: { deviceId: string; secret: string },
  pin: string
) => {
  await loginAndSwitchEnvironment(
    () =>
      callLogin({
        trustedDevice: { deviceId: device.deviceId, secret: device.secret, pin },
      }),
    async () => {
      throw new Meteor.Error(
        TrustedDeviceErrorCode.DEVICE_NOT_TRUSTED,
        'Your account uses the test environment. Log in with your password to continue.'
      );
    }
  );
};

/** Logs out. On the test environment, this is the only way back to production. */
export const logout = async () => {
  await endSession();
  if (getAppEnvironment()) switchAppEnvironment(null);
};

/** Sends a reset-password email. The link in it opens the web app. */
export const forgotPassword = async (email: string) => {
  const accounts = requireAccounts();
  await ensureServerReachable();
  await toPromise((callback) =>
    accounts.connection.call('forgotPassword', { email: email.trim() }, callback)
  );
};

/**
 * Changes the signed-in user's password. The server also revokes every other
 * login token for the user, so other devices and the web are signed out.
 */
export const changePassword = async (oldPassword: string, newPassword: string) => {
  const accounts = requireAccounts();
  await ensureServerReachable();
  const result = await toPromise((callback) =>
    accounts.connection.apply(
      'changePassword',
      [Accounts._hashPassword(oldPassword), Accounts._hashPassword(newPassword)],
      callback
    )
  );

  if (!result) {
    throw new Error('No result from changePassword.');
  }
};
