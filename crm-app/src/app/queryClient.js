import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000, // data counts as fresh for 30s: avoids needless refetches
      retry: 1, // default is 3, which makes failures feel slow
      refetchOnWindowFocus: false, // noisy during development; revisit for production
    },
    mutations: {
      retry: 0, // never auto-retry writes: risk of duplicates
    },
  },
})