import { correspondenceError } from './internal';

/*
 * Dictation, by ElevenLabs. The browser sends the audio straight to ElevenLabs, with a
 * token that works once. The API key (ELEVENLABS_API_KEY) stays on the server.
 */

const TOKEN_URL = 'https://api.elevenlabs.io/v1/single-use-token/realtime_scribe';
/** ElevenLabs ends a dictation after this long, e.g. one that was left on. */
const MAX_SESSION_SECONDS = 30 * 60;
const TIMEOUT_MS = 10_000;

const unavailable = () =>
  correspondenceError(
    'UNAVAILABLE',
    'Dictation is not available right now. Try again later, or type the letter.'
  );

/** A token for the browser to start one dictation with. */
export async function createTranscriptionToken(): Promise<string> {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    throw correspondenceError(
      'UNAVAILABLE',
      'Dictation is not set up on this server. You can type the letter instead.'
    );
  }
  try {
    const response = await fetch(
      `${TOKEN_URL}?max_session_duration_seconds=${MAX_SESSION_SECONDS}`,
      {
        method: 'POST',
        headers: { 'xi-api-key': apiKey },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      }
    );
    if (!response.ok) throw new Error(`ElevenLabs answered ${response.status}`);
    const { token } = (await response.json()) as { token?: string };
    if (!token) throw new Error('ElevenLabs gave no token');
    return token;
  } catch (error) {
    // The reason, such as a wrong key or no credit left, is for us and not for the user.
    // eslint-disable-next-line no-console
    console.error('Could not get a dictation token', error);
    throw unavailable();
  }
}
