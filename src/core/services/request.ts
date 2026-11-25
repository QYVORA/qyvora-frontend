import type { AxiosRequestConfig, AxiosResponse } from 'axios';
import type { ZodType } from 'zod';
import api from './api';
import { safeParse } from './safeParse';
import { getResponseSchema } from './responseSchemas';

function fallbackFor(schema: ZodType<unknown>): unknown {
  for (const candidate of [{}, [], null]) {
    const result = schema.safeParse(candidate);
    if (result.success) {
      return result.data;
    }
  }
  return null;
}

function validateResponse<T>(
  response: AxiosResponse<T>,
  method: string,
  url: string,
): AxiosResponse<T> {
  const config = response.config as AxiosResponse<T>['config'] | undefined;
  if (config?.responseType && config.responseType !== 'json') {
    return response;
  }

  const schema = getResponseSchema(method, url);
  const fallback = fallbackFor(schema);
  const data = safeParse(schema, response.data, `${method.toUpperCase()} ${url}`, fallback);

  return { ...response, data: data as T };
}

/**
 * Dev-only empty-data mode: append `?empty` to the URL to make every GET
 * resolve to the schema's safe defaults without touching the network. The
 * `import.meta.env.DEV` guard means this branch is stripped from production.
 */
const isEmptyDataMode = (): boolean => {
  if (!import.meta.env.DEV || typeof window === 'undefined') return false;
  try {
    return new URLSearchParams(window.location.search).has('empty');
  } catch {
    return false;
  }
};

function emptyResponse<T>(method: string, url: string): AxiosResponse<T> {
  const schema = getResponseSchema(method, url);
  const data = fallbackFor(schema) as T;

  return {
    data,
    status: 200,
    statusText: 'OK',
    headers: {},
    config: {} as AxiosResponse<T>['config'],
  };
}

const request = {
  get: async <T = unknown>(url: string, config?: AxiosRequestConfig) =>
    isEmptyDataMode()
      ? emptyResponse<T>('GET', url)
      : validateResponse(
          await (config ? api.get<T>(url, config) : api.get<T>(url)),
          'GET',
          url,
        ),
  post: async <T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    validateResponse(
      await (config
        ? api.post<T>(url, data, config)
        : data === undefined
          ? api.post<T>(url)
          : api.post<T>(url, data)),
      'POST',
      url,
    ),
  put: async <T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    validateResponse(
      await (config
        ? api.put<T>(url, data, config)
        : data === undefined
          ? api.put<T>(url)
          : api.put<T>(url, data)),
      'PUT',
      url,
    ),
  patch: async <T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    validateResponse(
      await (config
        ? api.patch<T>(url, data, config)
        : data === undefined
          ? api.patch<T>(url)
          : api.patch<T>(url, data)),
      'PATCH',
      url,
    ),
  delete: async <T = unknown>(url: string, config?: AxiosRequestConfig) =>
    validateResponse(
      await (config ? api.delete<T>(url, config) : api.delete<T>(url)),
      'DELETE',
      url,
    ),
};

export default request;
