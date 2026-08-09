'use client';

import * as React from 'react';
import { ThemeProvider as NextThemesProvider } from 'next-themes';

let didFilterScriptWarning = false;

// React 19 warns about next-themes' FOUC <script>; it still runs correctly on SSR.
if (typeof window !== 'undefined' && !didFilterScriptWarning) {
  didFilterScriptWarning = true;
  const originalError = console.error;
  console.error = (...args: unknown[]) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes(
        'Encountered a script tag while rendering React component',
      )
    ) {
      return;
    }
    originalError.apply(console, args);
  };
}

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
