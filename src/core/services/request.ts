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
  if (response.config?.responseType && response.config.responseType !== 'json') {
    return response;
  }

  const schema = getResponseSchema(method, url);
  const fallback = fallbackFor(schema);
  const data = safeParse(schema, response.data, `${method.toUpperCase()} ${url}`, fallback);

  return { ...response, data: data as T };
}

const request = {
  get: async <T = unknown>(url: string, config?: AxiosRequestConfig) =>
    validateResponse(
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
