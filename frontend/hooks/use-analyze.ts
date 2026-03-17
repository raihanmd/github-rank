import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
} from '@tanstack/react-query';
import { analyze, getResult, ApiError, type CachedResult } from '../lib/api';
import type { AnalysisResult } from '@/types/shared';
import { useAppStore } from '@/stores/app.store';

const ANALYSIS_KEY = 'analysis';
const RESULT_KEY = 'result';

export const analysisKeys = {
  all: [ANALYSIS_KEY] as const,
  results: () => [...analysisKeys.all, RESULT_KEY],
  result: (username: string) => [...analysisKeys.results(), username],
};

export class AnalysisError extends Error {
  constructor(
    message: string,
    public code: string,
    public status: number,
    public username: string
  ) {
    super(message);
    this.name = 'AnalysisError';
  }
}

const mapApiError = (error: Error, username: string): AnalysisError => {
  if (error instanceof ApiError) {
    return new AnalysisError(error.message, error.code, error.status, username);
  }
  return new AnalysisError(
    error.message || 'An unexpected error occurred',
    'unknown',
    0,
    username
  );
};

type QueryResult<T> = {
  data: T | undefined;
  isLoading: boolean;
  isError: boolean;
  error: AnalysisError | null;
  refetch: () => void;
};

type MutationResult<T> = {
  mutate: (username: string) => void;
  mutateAsync: (username: string) => Promise<T>;
  isPending: boolean;
  isError: boolean;
  error: AnalysisError | null;
  data: T | undefined;
  reset: () => void;
};

export function useAnalyze(): MutationResult<AnalysisResult> {
  const queryClient = useQueryClient();
  const { addToHistory, cacheResult, setIsSearching } = useAppStore();

  const mutation = useMutation<AnalysisResult, AnalysisError, string>({
    mutationFn: async (username: string) => {
      setIsSearching(true);
      try {
        const result = await analyze(username);
        return result;
      } finally {
        setIsSearching(false);
      }
    },
    onSuccess: (result, username) => {
      const historyItem = {
        username,
        result,
        analyzedAt: new Date().toISOString(),
      };
      addToHistory(historyItem);
      cacheResult(username, result);
      queryClient.setQueryData(analysisKeys.result(username), result);
    },
    onError: (error: AnalysisError) => {
      queryClient.invalidateQueries({ queryKey: analysisKeys.result(error.username) });
    },
    retry: (failureCount, error) => {
      if (error instanceof AnalysisError) {
        return error.status !== 404 && failureCount < 2;
      }
      return failureCount < 2;
    },
  });

  return {
    mutate: mutation.mutate,
    mutateAsync: mutation.mutateAsync,
    isPending: mutation.isPending,
    isError: mutation.isError,
    error: mutation.error ? mapApiError(mutation.error, mutation.variables || '') : null,
    data: mutation.data,
    reset: mutation.reset,
  };
}

export function useResult(
  username: string | null,
  options?: Partial<UseQueryOptions<CachedResult | null, AnalysisError>>
): QueryResult<CachedResult | null> {
  const getCachedResult = useAppStore((s) => s.getCachedResult);

  const query = useQuery<CachedResult | null, AnalysisError>({
    retry: 2,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
    queryKey: analysisKeys.result(username || ''),
    queryFn: async () => {
      if (!username) return null;
      
      const cached = getCachedResult(username);
      if (cached) {
        return {
          ...cached,
          cached_at: new Date().toISOString(),
        };
      }
      
      return getResult(username);
    },
    enabled: !!username,
    ...options,
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error ? mapApiError(query.error, username || '') : null,
    refetch: query.refetch,
  };
}

export function usePrefetchResult(username: string) {
  const queryClient = useQueryClient();
  const getCachedResult = useAppStore((s) => s.getCachedResult);

  return async () => {
    const cached = getCachedResult(username);
    if (cached) {
      queryClient.setQueryData(analysisKeys.result(username), {
        ...cached,
        cached_at: new Date().toISOString(),
      });
      return;
    }

    await queryClient.prefetchQuery({
      queryKey: analysisKeys.result(username),
      queryFn: () => getResult(username),
    });
  };
}
