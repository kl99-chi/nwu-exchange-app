'use client';

import { AuthProvider } from '@/context/auth-context';
import { ItemsProvider } from '@/context/items-context';
import type { ReactNode } from 'react';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <ItemsProvider>{children}</ItemsProvider>
    </AuthProvider>
  );
}
