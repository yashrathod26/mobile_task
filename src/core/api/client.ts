import { env } from '@/core/config/env';
import { logger } from '@/core/logging/logger';
import {
  ApiError,
  NetworkError,
  SessionExpiredError,
  TimeoutError,
} from '@/core/api/types';
import NetInfo from '@react-native-community/netinfo';

type RequestMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface RequestOptions {
  method?: RequestMethod;
  body?: unknown;
  headers?: Record<string, string>;
  timeout?: number;
  skipMock?: boolean;
}

type MockHandler = (path: string, options: RequestOptions) => Promise<unknown>;

let mockHandler: MockHandler | null = null;
let authToken: string | null = 'mock-session-token';
let sessionExpired = false;

export function registerMockHandler(handler: MockHandler) {
  mockHandler = handler;
}

export function setAuthToken(token: string | null) {
  authToken = token;
  sessionExpired = false;
}

export function simulateSessionExpiry() {
  sessionExpired = true;
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function shouldSimulateFailure(): boolean {
  return Math.random() < env.MOCK_FAILURE_RATE;
}

async function checkConnectivity(): Promise<void> {
  const state = await NetInfo.fetch();
  if (!state.isConnected) {
    throw new NetworkError();
  }
}

export async function apiClient<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { method = 'GET', body, headers = {}, timeout = env.API_TIMEOUT_MS } =
    options;

  await checkConnectivity();

  if (sessionExpired) {
    throw new SessionExpiredError();
  }

  if (env.MOCK_SLOW_NETWORK_MS > 0) {
    await delay(env.MOCK_SLOW_NETWORK_MS + Math.random() * 500);
  }

  if (shouldSimulateFailure()) {
    logger.warn('Simulated API failure', { path });
    throw new ApiError('Service temporarily unavailable', 503, 'SIMULATED_FAILURE');
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    if (mockHandler) {
      const result = await mockHandler(path, { method, body, headers });
      return result as T;
    }

    const response = await fetch(`${env.API_BASE_URL}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    let data: unknown;
    const text = await response.text();

    if (!text) {
      throw new ApiError('Empty response from server', response.status, 'EMPTY_RESPONSE');
    }

    try {
      data = JSON.parse(text);
    } catch {
      throw new ApiError('Invalid JSON response', response.status, 'INVALID_JSON');
    }

    if (!response.ok) {
      const message =
        (data as { message?: string })?.message ?? 'Request failed';
      if (response.status === 401) {
        throw new SessionExpiredError(message);
      }
      throw new ApiError(message, response.status);
    }

    return data as T;
  } catch (error) {
    clearTimeout(timeoutId);

    if (error instanceof ApiError || error instanceof NetworkError || error instanceof SessionExpiredError) {
      throw error;
    }

    if (error instanceof Error && error.name === 'AbortError') {
      throw new TimeoutError();
    }

    if (error instanceof Error && 'statusCode' in error) {
      const statusCode = (error as Error & { statusCode: number }).statusCode;
      throw new ApiError(error.message, statusCode);
    }

    logger.error('API request failed', { path, error: String(error) });
    throw new ApiError('Unexpected error occurred', 500);
  }
}
