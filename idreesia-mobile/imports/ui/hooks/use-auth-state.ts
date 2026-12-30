import { useTracker } from 'meteor/react-meteor-data';
import type { DDPStatus } from 'meteor/ddp-client';

import { getBackendAccounts, getBackendConnection } from '/imports/startup/backend';

export interface AuthState {
  userId: string | null;
  loggingIn: boolean;
  connected: boolean;
  status: DDPStatus['status'] | null;
}

/** Reactive auth and connection state of the backend DDP connection. */
export const useAuthState = (): AuthState =>
  useTracker(() => {
    // Re-runs when the app switches environment (backend.ts).
    const backendAccounts = getBackendAccounts();
    const backendConnection = getBackendConnection();
    if (!backendAccounts || !backendConnection) {
      return { userId: null, loggingIn: false, connected: false, status: null };
    }

    const { connected, status } = backendConnection.status();
    return {
      userId: backendAccounts.userId(),
      loggingIn: backendAccounts.loggingIn(),
      connected,
      status,
    };
  }, []);
