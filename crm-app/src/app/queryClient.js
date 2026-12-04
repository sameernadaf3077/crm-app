import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000, // data counts as fresh for 30s: avoids needless refetches
      // Retry once for server/network failures, never for 4xx (a 404 or 422 won't fix itself)
      retry: (failureCount, error) => {
        const isClientError = error?.status >= 400 && error?.status < 500
        return !isClientError && failureCount < 1
      },
      refetchOnWindowFocus: false, // noisy during development; revisit for production
    },
    mutations: {
      retry: 0, // never auto-retry writes: risk of duplicates
    },
  },
})