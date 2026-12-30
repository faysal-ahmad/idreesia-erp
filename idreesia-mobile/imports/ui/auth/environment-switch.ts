import { useSyncExternalStore } from 'react';

// Whether a login is moving the user to another environment, after
// production refused it and named that environment (ui/auth/accounts.ts).
// While 'switching', the app shows "Switching to Test Environment…" over the
// login screen and logs in again there.
export type EnvironmentSwitchState = 'idle' | 'switching';

let state: EnvironmentSwitchState = 'idle';
const listeners = new Set<() => void>();

export const setEnvironmentSwitchState = (next: EnvironmentSwitchState) => {
  if (next === state) return;
  state = next;
  listeners.forEach(listener => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useEnvironmentSwitchState = (): EnvironmentSwitchState =>
  useSyncExternalStore(subscribe, () => state);
