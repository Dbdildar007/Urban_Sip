import {AppConfigInstance} from '../config/env';
import {isSecureUrl} from '../security/sanitize';
import {SecureKeys, secureGet} from '../security/secureStorage';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  timeoutMs?: number;
  auth?: boolean;
}

/** HTTPS-only fetch wrapper with timeout, auth header and no secret logging. */
export const apiRequest = async <T>(
  path: string,
  {method = 'GET', body, timeoutMs = 15000, auth = true}: RequestOptions = {},
): Promise<T> => {
  const url = `${AppConfigInstance.apiBaseUrl}${path}`;
  if (!isSecureUrl(url, AppConfigInstance.env === 'development')) {
    throw new ApiError(0, 'Insecure endpoint blocked');
  }
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
  if (auth) {
    const token = await secureGet(SecureKeys.accessToken);
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new ApiError(res.status, `Request failed (${res.status})`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
};
