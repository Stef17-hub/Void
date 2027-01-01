import type { Subscription, SubscriptionStatus } from '../types/subscription';
import type { SubscriptionPayload } from '../utils/validation';

const rawBaseUrl =
  import.meta.env.VITE_API_URL?.trim() || 'http://localhost:3001/api';
const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

export class ApiError extends Error {
  status: number;
  fieldErrors?: Record<string, string>;

  constructor(
    message: string,
    status: number,
    fieldErrors?: Record<string, string>,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

interface ErrorResponseBody {
  message?: unknown;
  errors?: unknown;
}

function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    (error as { name?: unknown }).name === 'AbortError'
  );
}

function parseFieldErrors(value: unknown): Record<string, string> | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return undefined;
  }

  const result: Record<string, string> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry === 'string') {
      result[key] = entry;
    }
  }

  return Object.keys(result).length > 0 ? result : undefined;
}

async function requestJson<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch (error) {
    if (isAbortError(error)) {
      throw error;
    }
    throw new ApiError(
      'No se pudo conectar con la API. Comprueba que el servidor esté encendido.',
      0,
    );
  }

  if (!response.ok) {
    let message = `Error en la petición (HTTP ${response.status}).`;
    let fieldErrors: Record<string, string> | undefined;

    try {
      const body = (await response.json()) as ErrorResponseBody;
      if (typeof body.message === 'string' && body.message.trim()) {
        message = body.message;
      }
      fieldErrors = parseFieldErrors(body.errors);
    } catch {
      // Mantiene el mensaje genérico si la respuesta no trae JSON.
    }

    throw new ApiError(message, response.status, fieldErrors);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function getSubscriptions(signal?: AbortSignal): Promise<Subscription[]> {
  return requestJson<Subscription[]>('/subscriptions', { signal });
}

export function createSubscriptionRequest(
  payload: SubscriptionPayload,
): Promise<Subscription> {
  return requestJson<Subscription>('/subscriptions', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateSubscriptionRequest(
  id: string,
  payload: SubscriptionPayload,
): Promise<Subscription> {
  return requestJson<Subscription>(
    `/subscriptions/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
  );
}

export function updateSubscriptionStatusRequest(
  id: string,
  status: SubscriptionStatus,
): Promise<Subscription> {
  return requestJson<Subscription>(
    `/subscriptions/${encodeURIComponent(id)}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    },
  );
}

export function deleteSubscriptionRequest(id: string): Promise<void> {
  return requestJson<void>(`/subscriptions/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function resetSubscriptionsRequest(): Promise<Subscription[]> {
  return requestJson<Subscription[]>('/subscriptions/reset', {
    method: 'POST',
  });
}