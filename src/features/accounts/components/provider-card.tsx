'use client';

import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import type {
  AccountProviderCatalogItem,
  ConnectedAccount,
} from '@/features/accounts/types';

export function ProviderCard({
  provider,
  account,
  active,
  onSelect,
}: {
  provider: AccountProviderCatalogItem;
  account?: ConnectedAccount;
  active: boolean;
  onSelect: () => void;
}) {
  const t = useTranslations('Accounts');
  const tCommon = useTranslations('Common');
  const connected = Boolean(account?.is_connected);

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'w-full rounded-[12px] border px-4 py-4 text-left transition-colors',
        active
          ? 'border-primary bg-primary/3'
          : 'border-border bg-card hover:border-primary/40',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-foreground font-semibold">
              {provider.display_name}
            </p>
            {account?.is_default && (
              <span className="text-primary bg-primary/10 rounded-md px-2 py-0.5 text-[11px] font-semibold">
                {tCommon('default')}
              </span>
            )}
          </div>
          <p className="text-muted-foreground mt-1 text-sm">
            {provider.description}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {provider.capabilities.slice(0, 5).map((cap) => (
              <span
                key={cap}
                className="border-border text-muted-foreground rounded-md border px-2 py-0.5 text-[11px]"
              >
                {cap}
              </span>
            ))}
          </div>
          {account?.last_synced_label && connected && (
            <p className="text-muted-foreground mt-2 text-xs">
              {t('synced', { label: account.last_synced_label })}
            </p>
          )}
        </div>
        <span
          className={cn(
            'shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold capitalize',
            connected
              ? 'text-success bg-emerald-50 dark:bg-emerald-950/40'
              : 'bg-muted text-muted-foreground',
          )}
        >
          {connected ? tCommon('connected') : tCommon('notConnected')}
        </span>
      </div>
    </button>
  );
}
