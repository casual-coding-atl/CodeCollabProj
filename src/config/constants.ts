/** Client-side constants: TanStack Query defaults (see ./queryClient). */

export const QUERY_CONFIG = {
  STALE_TIME: 5 * 60 * 1000, // 5 minutes
  CACHE_TIME: 10 * 60 * 1000, // 10 minutes
  RETRY_DELAY_BASE: 1000, // Base delay for exponential backoff
  RETRY_DELAY_MAX: 30000, // Maximum retry delay
  MAX_RETRIES: 2,
} as const;
