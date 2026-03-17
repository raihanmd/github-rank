'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';
import { QueryProvider } from '@/components/providers/query-provider';
import { useAppStore } from '@/stores/app.store';

function ThemedProvider({ children }: { children: React.ReactNode }) {
  const theme = useAppStore((s) => s.theme);

  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem forcedTheme={theme}>
      {children}
    </NextThemesProvider>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryProvider>
      <ThemedProvider>{children}</ThemedProvider>
    </QueryProvider>
  );
}
