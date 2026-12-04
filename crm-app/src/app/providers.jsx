
// import { Provider } from "react-redux";
// import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
// import { Toaster } from "sonner";

// import { store } from "../store/store";

// // React Query configuration
// const queryClient = new QueryClient({
//   defaultOptions: {
//     queries: {
//       staleTime: 30 * 1000,
//       retry: 1,
//     },
//   },
// });

// function Providers({ children }) {
//   return (
//     <Provider store={store}>
//       <QueryClientProvider client={queryClient}>
//         {children}
//         <Toaster position="top-right" richColors />
//       </QueryClientProvider>
//     </Provider>
//   );
// }

// export default Providers;

import { Provider as ReduxProvider } from 'react-redux'
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { Toaster } from 'sonner'
import { store } from '@/app/store'
import { queryClient } from '@/app/queryClient'

export default function AppProviders({ children }) {
  return (
    <ReduxProvider store={store}>
      <QueryClientProvider client={queryClient}>
        {children}
        <Toaster position="top-right" richColors closeButton />
        <ReactQueryDevtools initialIsOpen={false} />
      </QueryClientProvider>
    </ReduxProvider>
  )
}