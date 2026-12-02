import { API_BASE, missingApiMessage } from './config';

let authToken = null;

export function setAuthToken(token) {
  authToken = token || null;
}

export class ApiError extends Error {
  constructor(message, status = 0, body = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

/**
 * Call the shared backend with the native bearer token. Cookies are never
 * required; the web client keeps its HttpOnly session cookie.
 */
export async function api(path, options = {}) {
  const { method = 'GET', body, timeoutMs = 30000, headers = {} } = options;
  if (!API_BASE) throw new ApiError(missingApiMessage(), 0, null);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${API_BASE}/api${path}`, {
      method,
      headers: {
        accept: 'application/json',
        ...(body !== undefined ? { 'content-type': 'application/json' } : {}),
        ...(authToken ? { authorization: `Bearer ${authToken}` } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    const text = await response.text();
    let payload = null;
    if (text) {
      try { payload = JSON.parse(text); } catch { payload = text; }
    }
    if (!response.ok) {
      const message = payload && typeof payload === 'object' && payload.error
        ? payload.error
        : `The server returned ${response.status}.`;
      throw new ApiError(message, response.status, payload);
    }
    return payload;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new ApiError('The server took too long to respond. Check your connection and try again.', 0, null);
    }
    if (error instanceof ApiError) throw error;
    throw new ApiError(
      `Could not reach the server at ${API_BASE}. Check the API URL and your internet connection.`,
      0,
      null,
    );
  } finally {
    clearTimeout(timer);
  }
}

export { API_BASE };
