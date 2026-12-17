import { createRouter } from '@tanstack/react-router';
import { QueryClient } from '@tanstack/react-query';
import { Loader2, PawPrint } from 'lucide-react';
import { routeTree } from './routeTree.gen';

export const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
});

function Pending() {
  return (
    <div className="grid min-h-screen place-items-center bg-background text-primary">
      <Loader2 className="animate-spin" size={28} aria-label="Loading" />
    </div>
  );
}

function Failed({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="grid min-h-screen place-items-center bg-background p-6 text-center">
      <div className="max-w-sm">
        <PawPrint className="mx-auto mb-4 text-primary" size={32} />
        <h1 className="font-display text-2xl">We couldn't load this page</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
        <button onClick={reset} className="mt-5 rounded-full bg-primary px-5 py-2 text-sm text-primary-foreground">Try again</button>
      </div>
    </div>
  );
}

export const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: 'intent',
  scrollRestoration: true,
  defaultPendingMs: 300,
  defaultPendingComponent: Pending,
  defaultErrorComponent: Failed,
});

declare module '@tanstack/react-router' {
  interface Register { router: typeof router }
}
