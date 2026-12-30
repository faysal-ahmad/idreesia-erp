import { isSampleDataAllowed, serverEnvironment } from './common';

/** The server's environment, and whether sample data may be added here. */
export function getSampleDataStatus() {
  const environment = serverEnvironment();
  return { environment, allowed: isSampleDataAllowed(environment) };
}
