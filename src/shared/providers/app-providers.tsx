'use client';

import { useLocale } from 'next-intl';
import { DirectionProvider } from '@/components/ui/direction';
import { ThemeProvider } from '@/shared/providers/theme-provider';
import { TradingProviderContext } from '@/shared/trading';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Toaster } from '@/components/ui/sonner';
import { isRtlLocale } from '@/i18n/routing';

export function AppProviders({ children }: { children: React.ReactNode }) {
  const locale = useLocale();
  const direction = isRtlLocale(locale) ? 'rtl' : 'ltr';

  return (
    <DirectionProvider direction={direction}>
      <ThemeProvider
        attribute="class"
        defaultTheme="light"
        enableSystem
        disableTransitionOnChange
      >
        <TradingProviderContext>
          <TooltipProvider delay={200}>
            {children}
            <Toaster
              richColors
              position={direction === 'rtl' ? 'top-left' : 'top-right'}
            />
          </TooltipProvider>
        </TradingProviderContext>
      </ThemeProvider>
    </DirectionProvider>
  );
}
