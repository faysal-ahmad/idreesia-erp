import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createTranscriptionToken } from './transcription';

const fetchMock = vi.fn();
const unavailable = { extensions: { code: 'UNAVAILABLE' } };

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  vi.stubEnv('ELEVENLABS_API_KEY', 'secret-key');
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('a dictation token', () => {
  it('comes from ElevenLabs, asked for with the key', async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ token: 'once' })));
    expect(await createTranscriptionToken()).toBe('once');
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe(
      'https://api.elevenlabs.io/v1/single-use-token/realtime_scribe?max_session_duration_seconds=1800'
    );
    expect(options).toMatchObject({ method: 'POST', headers: { 'xi-api-key': 'secret-key' } });
  });

  it('is refused without a key', async () => {
    vi.stubEnv('ELEVENLABS_API_KEY', '');
    await expect(createTranscriptionToken()).rejects.toMatchObject(unavailable);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('is refused, without the reason, when ElevenLabs fails', async () => {
    fetchMock.mockResolvedValueOnce(new Response('bad key', { status: 401 }));
    const error = await createTranscriptionToken().catch(problem => problem);
    expect(error).toMatchObject(unavailable);
    expect(error.message).not.toMatch(/401|key/);

    fetchMock.mockRejectedValueOnce(new Error('offline'));
    await expect(createTranscriptionToken()).rejects.toMatchObject(unavailable);

    fetchMock.mockResolvedValueOnce(new Response('{}'));
    await expect(createTranscriptionToken()).rejects.toMatchObject(unavailable);
  });
});
