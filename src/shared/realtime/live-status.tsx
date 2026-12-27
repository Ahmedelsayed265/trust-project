'use client';

import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { useRealtime } from '@/shared/realtime/realtime-provider';

/** The header's "Live" dot: whether prices on screen are moving right now. */
export function LiveStatus({ className }: { className?: string }) {
  const { status } = useRealtime();
  const t = useTranslations('Realtime');

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
        status === 'live' && 'bg-success/10 text-success',
        status === 'connecting' &&
          'bg-amber-500/10 text-amber-600 dark:text-amber-400',
        status === 'offline' && 'bg-muted text-muted-foreground',
        className,
      )}
      title={t(`${status}Hint`)}
      role="status"
      aria-live="polite"
    >
      <span
        className={cn(
          'size-1.5 rounded-full bg-current',
          status === 'live' && 'animate-pulse',
        )}
      />
      {t(status)}
    </span>
  );
}
