import { AccountsClient, type CallLoginMethodOptions } from 'meteor/accounts-base';
import { DDP, type DDPConnection } from 'meteor/ddp-client';
import { Meteor } from 'meteor/meteor';
import { Tracker } from 'meteor/tracker';
import type { AppEnvironmentValue } from 'meteor/idreesia-common/constants';

import { getBackendUrl, storeAppEnvironment } from './app-environment';

// The mobile app has no database of its own. Accounts go over a dedicated DDP
// connection to idreesia-web, and data goes over that server's /graphql
// endpoint (see apollo-client.ts).
//
// The backend can change while the app runs: a user marked for the test
// environment is moved there when they log in, and back to production when
// they log out (ui/auth/accounts.ts). So the connection and accounts client
// are replaced by switchAppEnvironment, and code reads them through
// getBackendConnection() / getBackendAccounts() each time, never keeping its
// own copy. Both are reactive, so useTracker re-runs after a switch.

export { getBackendUrl } from './app-environment';

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1']);

/**
 * Makes a file URL from the backend (e.g. a photo in object storage) usable
 * on this device. In development the backend builds them from
 * S3_PUBLIC_ENDPOINT=http://localhost:9000, but on a phone "localhost" is the
 * phone itself. When the app reaches the backend by the Mac's LAN address
 * (scripts/run-mobile-device.mjs), point localhost URLs at that address too.
 * Other URLs (Spaces, the CDN) are returned unchanged.
 */
export const toDeviceUrl = <T extends string | null | undefined>(url: T): T => {
  const backendUrl = getBackendUrl();
  if (!url || !backendUrl) return url;
  try {
    const backendHost = new URL(backendUrl).hostname;
    const parsed = new URL(url);
    if (!LOCAL_HOSTS.has(parsed.hostname) || LOCAL_HOSTS.has(backendHost)) return url;
    parsed.hostname = backendHost;
    return parsed.toString() as T;
  } catch {
    return url;
  }
};

/**
 * accounts-base finishes a successful login by waiting for the global
 * Meteor.userAsync() to return a user before it clears loggingIn() and runs
 * the callback. That reads the app's default connection, so for a client on
 * any other connection it never resolves: loggingIn() sticks at true and the
 * login callback never fires. This finishes the login once the result is in.
 * makeClientLoggedIn (token storage + userId) runs synchronously right after
 * validateResult returns, so it has happened by the next microtask.
 *
 * Overriding the method (rather than patching an instance) matters: the
 * constructor already calls it to resume a stored session.
 */
class BackendAccountsClient extends AccountsClient {
  callLoginMethod(options: CallLoginMethodOptions) {
    let finished = false;
    const finish = (error?: Meteor.Error | Error | null, result?: unknown) => {
      if (finished) return;
      finished = true;
      options.userCallback?.(error, result);
    };

    super.callLoginMethod({
      ...options,
      validateResult: result => {
        options.validateResult?.(result);
        queueMicrotask(() => {
          this._setLoggingIn(false);
          finish(undefined, result);
        });
      },
      // Still used by accounts-base on the error path.
      userCallback: finish,
    });
  }
}

interface Backend {
  url: string;
  connection: DDPConnection | null;
  accounts: AccountsClient | null;
}

// Stores its login token in localStorage under keys namespaced by the backend
// URL, and resumes that session automatically on startup.
const connect = (url: string): Backend => {
  if (!url) return { url, connection: null, accounts: null };
  const connection = DDP.connect(url);
  return { url, connection, accounts: new BackendAccountsClient({ connection }) };
};

/** Stops everything the old client runs, so nothing keeps talking to it. */
const disconnect = ({ connection, accounts }: Backend) => {
  const internals = accounts as unknown as {
    _pollIntervalTimer?: ReturnType<typeof setInterval>;
    _reconnectStopper?: { stop(): void };
  } | null;
  if (internals?._pollIntervalTimer) clearInterval(internals._pollIntervalTimer);
  internals?._reconnectStopper?.stop();
  connection?.disconnect();
};

let backend = connect(getBackendUrl());
const backendChanged = new Tracker.Dependency();

export const getBackendConnection = (): DDPConnection | null => {
  backendChanged.depend();
  return backend.connection;
};

export const getBackendAccounts = (): AccountsClient | null => {
  backendChanged.depend();
  return backend.accounts;
};

/**
 * Moves the app to another environment (null: production) and reconnects.
 * The caller logs out of the old backend first; its session stays stored
 * under the old URL otherwise.
 */
export const switchAppEnvironment = (environment: AppEnvironmentValue | null) => {
  storeAppEnvironment(environment);
  const url = getBackendUrl();
  if (url === backend.url) return;
  disconnect(backend);
  backend = connect(url);
  backendChanged.changed();
};
