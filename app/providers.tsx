'use client';

import { Amplify } from 'aws-amplify';
import { amplifyConfig } from '../_lib/amplify';

// Configure Amplify on the client side
if (typeof window !== 'undefined') {
  try {
    Amplify.configure(amplifyConfig);
  } catch (error) {
    console.error('Failed to configure Amplify:', error);
  }
}

import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AppRouterCacheProvider>
        {children}
    </AppRouterCacheProvider>
  );
}