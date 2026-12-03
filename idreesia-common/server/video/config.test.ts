import { afterEach, describe, expect, it } from 'vitest';

import { getVideoConfig, isVideoCallsEnabled } from './config';

const VARS = ['VIDEO_CALLS_ENABLED', 'JITSI_URL', 'JITSI_ROOM_SECRET', 'JITSI_ROOM_CENSUS_URL'];
const saved = Object.fromEntries(VARS.map(name => [name, process.env[name]]));

const setEnv = (values: Record<string, string | undefined>) => {
  VARS.forEach(name => {
    const value = values[name];
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  });
};

describe('video config', () => {
  afterEach(() => setEnv(saved));

  it('is off when VIDEO_CALLS_ENABLED is missing or not "true"', () => {
    const jitsi = { JITSI_URL: 'https://meet.test', JITSI_ROOM_SECRET: 's' };
    for (const value of [undefined, '', 'false', '1', 'TRUE']) {
      setEnv({ ...jitsi, VIDEO_CALLS_ENABLED: value });
      expect(isVideoCallsEnabled()).toBe(false);
      expect(() => getVideoConfig()).toThrow('Video calls are not available yet.');
    }
  });

  it('gives the Jitsi settings when VIDEO_CALLS_ENABLED is "true"', () => {
    setEnv({
      VIDEO_CALLS_ENABLED: 'true',
      JITSI_URL: 'https://meet.test/',
      JITSI_ROOM_SECRET: 's',
    });
    expect(isVideoCallsEnabled()).toBe(true);
    expect(getVideoConfig()).toEqual({
      url: 'https://meet.test',
      roomSecret: 's',
      censusUrl: undefined,
    });
  });

  it('still needs the Jitsi settings when enabled', () => {
    setEnv({ VIDEO_CALLS_ENABLED: 'true' });
    expect(() => getVideoConfig()).toThrow('Missing env vars: JITSI_URL, JITSI_ROOM_SECRET');
  });
});
