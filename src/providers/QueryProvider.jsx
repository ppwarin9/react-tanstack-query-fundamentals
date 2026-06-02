// ─────────────────────────────────────────────────────────────────────────────
// TODO 1 — Set up QueryClient and QueryClientProvider
//
// Steps:
//   1. Import QueryClient and QueryClientProvider from '@tanstack/react-query'
//   2. Create a QueryClient instance. Configure it with:
//      defaultOptions.queries.staleTime = 1000 * 60 * 5   (5 minutes)
//      defaultOptions.queries.retry     = 1
//   3. Wrap {children} inside <QueryClientProvider client={queryClient}>
//
// Question to answer before coding:
//   Why do we create the QueryClient *outside* the component body?
//   What would happen if we created it inside the component on every render?
// ─────────────────────────────────────────────────────────────────────────────

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 5 * 60,
      retry: 1,
    },
  },
});

export default function QueryProvider({ children }) {
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
