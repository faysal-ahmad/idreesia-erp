import { Accounts } from 'meteor/accounts-base';

/**
 * POSTs JSON to one of the /api/hr-karkun-ai chat endpoints and calls onEvent with
 * each Server-Sent Event it streams back (one JSON object per `data:` line).
 * Resolves when the stream ends. An error response before the stream starts
 * calls onError with the server's message; so does a lost connection. Aborting
 * through the signal ends quietly.
 */
export async function postEventStream(
  url: string,
  body: unknown,
  {
    signal,
    onEvent,
    onError,
    failure,
  }: {
    signal: AbortSignal;
    onEvent: (event: Record<string, any>) => void;
    onError?: (error: string) => void;
    /** Said when the request fails without a message of its own. */
    failure: string;
  }
) {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        authorization: (Accounts as any)._storedLoginToken() ?? '',
      },
      body: JSON.stringify(body),
      signal,
    });
    if (!response.ok || !response.body) {
      const json = await response.json().catch(() => null);
      onError?.(json?.error ?? `${failure} (${response.status}).`);
      return;
    }
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let boundary = buffer.indexOf('\n\n');
      while (boundary !== -1) {
        const chunk = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);
        chunk
          .split('\n')
          .filter(line => line.startsWith('data:'))
          .forEach(line => {
            try {
              onEvent(JSON.parse(line.slice(5).trim()));
            } catch {
              // Ignore a malformed event rather than lose the rest of the answer.
            }
          });
        boundary = buffer.indexOf('\n\n');
      }
    }
  } catch (error) {
    if ((error as Error).name !== 'AbortError') {
      onError?.('The connection to the AI was lost. Please try again.');
    }
  }
}
