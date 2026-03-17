import type { AnalysisResult } from '../types/shared';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3000';

export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function analyze(username: string): Promise<AnalysisResult> {
  const response = await fetch(`${BACKEND_URL}/api/analyze`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'unknown' }));
    if (response.status === 404) {
      throw new ApiError('user_not_found', error.error || 'User not found', 404);
    }
    if (response.status === 429) {
      throw new ApiError('rate_limited', error.error || 'Rate limited', 429);
    }
    throw new ApiError('unknown', error.error || 'Request failed', response.status);
  }

  return response.json();
}

export interface CachedResult extends AnalysisResult {
  cached_at: string;
}

export async function getResult(username: string): Promise<CachedResult | null> {
  const response = await fetch(`${BACKEND_URL}/api/result/${encodeURIComponent(username)}`);

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'unknown' }));
    throw new ApiError('unknown', error.error || 'Request failed', response.status);
  }

  return response.json();
}
