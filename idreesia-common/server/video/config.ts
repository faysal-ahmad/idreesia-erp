export interface VideoConfig {
  url: string;
  roomSecret: string;
  /**
   * Jitsi's room census (prosody's /room-census), which lists the rooms and
   * their participant counts. Optional: without it the ERP cannot tell a
   * call that is starting from one that is running, so it never announces.
   */
  censusUrl?: string;
}

const REQUIRED_VARS = ['JITSI_URL', 'JITSI_ROOM_SECRET'] as const;

/**
 * Audio/video calls (discussions and meetings) are off unless
 * VIDEO_CALLS_ENABLED is explicitly 'true'. While off, the clients show the
 * call options disabled and the server refuses to hand out call links.
 *
 * Read lazily rather than at import time: the server loads .env via dotenv
 * during startup, which can run after this module is first imported.
 */
export function isVideoCallsEnabled(): boolean {
  return process.env.VIDEO_CALLS_ENABLED === 'true';
}

export function getVideoConfig(): VideoConfig {
  if (!isVideoCallsEnabled()) {
    throw new Error('Video calls are not available yet.');
  }

  const missing = REQUIRED_VARS.filter(name => !process.env[name]);
  if (missing.length > 0) {
    throw new Error(
      `Video calls are not configured. Missing env vars: ${missing.join(', ')}`
    );
  }

  return {
    url: (process.env.JITSI_URL as string).replace(/\/+$/, ''),
    roomSecret: process.env.JITSI_ROOM_SECRET as string,
    censusUrl: process.env.JITSI_ROOM_CENSUS_URL || undefined,
  };
}
