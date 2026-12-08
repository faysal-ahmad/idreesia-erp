import { getChatConfig } from './config';

/**
 * Thin client for the Rocket.Chat REST API. Only the ERP server talks to
 * Rocket.Chat - the browser goes through ERP GraphQL (and the ERP media
 * proxy), so the Rocket.Chat URL and the service account's token never leave
 * the server.
 */
export class ChatError extends Error {
  statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.name = 'ChatError';
    this.statusCode = statusCode;
  }
}

type QueryValue = string | number | boolean | undefined | null;

/**
 * A chat login. Calls default to the ERP service account; pass a user's own
 * credentials (see user-tokens.ts) to act as that user.
 */
export interface ChatCredentials {
  userId: string;
  authToken: string;
}

const authHeaders = (credentials?: ChatCredentials) => {
  const { userId, authToken } = credentials ?? getChatConfig();
  return { 'X-User-Id': userId, 'X-Auth-Token': authToken };
};

const buildUrl = (path: string, query?: Record<string, QueryValue>) => {
  const { url } = getChatConfig();
  const fullUrl = new URL(`${url}${path}`);
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        fullUrl.searchParams.set(key, String(value));
      }
    });
  }
  return fullUrl.toString();
};

// How long Rocket.Chat gets to start answering. Without a limit a stuck
// Rocket.Chat (e.g. a file write its storage refused, which it never reports
// back) holds the request until the gateway in front of the ERP gives up
// with a 504.
const REQUEST_TIMEOUT_MS = 20_000;
const UPLOAD_TIMEOUT_MS = 60_000;

/**
 * fetch with a time limit on Rocket.Chat starting to answer. The limit ends
 * once the response headers arrive, so streaming a large body is not cut off.
 */
const fetchWithTimeout = async (
  url: string,
  init: RequestInit,
  timeoutMs = REQUEST_TIMEOUT_MS
): Promise<Response> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (error) {
    if (controller.signal.aborted) {
      throw new ChatError(504, 'Chat did not respond in time.');
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
};

const parseResponse = async <T>(response: Response): Promise<T> => {
  let body: any = null;
  try {
    body = await response.json();
  } catch {
    // Non-JSON body, handled below.
  }

  if (!response.ok || body?.success === false) {
    const message =
      body?.error ?? body?.message ?? `Chat request failed (${response.status})`;
    throw new ChatError(response.ok ? 502 : response.status, message);
  }

  return body as T;
};

export const chatGet = async <T>(
  path: string,
  query?: Record<string, QueryValue>,
  credentials?: ChatCredentials
): Promise<T> => {
  const response = await fetchWithTimeout(buildUrl(path, query), {
    headers: authHeaders(credentials),
  });
  return parseResponse<T>(response);
};

export const chatPost = async <T>(
  path: string,
  body: unknown,
  credentials?: ChatCredentials
): Promise<T> => {
  const response = await fetchWithTimeout(buildUrl(path), {
    method: 'POST',
    headers: { ...authHeaders(credentials), 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return parseResponse<T>(response);
};

/** POSTs a multipart form, e.g. a file upload. */
export const chatPostMultipart = async <T>(
  path: string,
  formData: FormData,
  credentials?: ChatCredentials
): Promise<T> => {
  // fetch sets the multipart Content-Type (with its boundary) itself.
  const response = await fetchWithTimeout(
    buildUrl(path),
    { method: 'POST', headers: authHeaders(credentials), body: formData },
    UPLOAD_TIMEOUT_MS
  );
  return parseResponse<T>(response);
};

/**
 * Fetches a raw (non-JSON) resource such as an uploaded file. The caller
 * streams the response body on.
 */
export const chatFetchRaw = async (
  path: string,
  { authenticated = true }: { authenticated?: boolean } = {}
): Promise<Response> => {
  // Sending the service account's headers makes Rocket.Chat check access as
  // that user, so requests made with other credentials (e.g. a visitor's
  // room token in the query string) must leave them out.
  const response = await fetchWithTimeout(buildUrl(path), {
    headers: authenticated ? authHeaders() : {},
  });
  if (!response.ok) {
    throw new ChatError(
      response.status,
      `Chat request failed (${response.status})`
    );
  }
  return response;
};
