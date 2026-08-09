'use client';

import { useTranslations } from 'next-intl';
import { Check, Link2Off, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatMoney } from '@/shared/trading';
import type { ConnectedAccount, SyncSnapshot } from '@/features/accounts/types';

type AccountConnectedPanelProps = {
  account: ConnectedAccount;
  snapshot?: SyncSnapshot;
  providerId: string;
  syncing: boolean;
  settingDefault: boolean;
  disconnecting: boolean;
  onSync: (providerId: string) => void;
  onSetDefault: (providerId: string) => void;
  onDisconnect: (providerId: string) => void;
};

export function AccountConnectedPanel({
  account,
  snapshot,
  providerId,
  syncing,
  settingDefault,
  disconnecting,
  onSync,
  onSetDefault,
  onDisconnect,
}: AccountConnectedPanelProps) {
  const t = useTranslations('Accounts');
  const tCommon = useTranslations('Common');

  return (
    <>
      <div className="border-border space-y-1.5 rounded-[12px] border px-3 py-3 text-sm">
        <div className="flex items-start justify-between gap-2">
          <p className="text-foreground font-medium">{account.label}</p>
          {account.is_default && (
            <span className="text-primary bg-primary/10 inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold">
              <Star className="size-3" />
              {tCommon('default')}
            </span>
          )}
        </div>
        <p className="text-muted-foreground">
          {t('environmentValue', { env: account.environment })}
        </p>
        <p className="text-muted-foreground">
          {t('apiKeyMasked', { key: account.api_key_masked ?? '—' })}
        </p>
        <p className="text-muted-foreground">
          {t('permissions', {
            list: account.permissions.join(', ') || '—',
          })}
        </p>
        <p className="text-muted-foreground">
          {account.last_synced_label
            ? t('lastSync', { label: account.last_synced_label })
            : t('lastSyncNever')}
        </p>
        {snapshot && (
          <p className="text-foreground mt-2 font-semibold">
            {t('equityBuyingPower', {
              equity: formatMoney(snapshot.equity, snapshot.currency),
              buyingPower: formatMoney(
                snapshot.buying_power,
                snapshot.currency,
              ),
            })}
          </p>
        )}
        {account.error_message && (
          <p className="text-destructive mt-2">{account.error_message}</p>
        )}
      </div>

      <p className="text-muted-foreground text-xs">{t('fundNote')}</p>

      <div className="grid gap-2">
        <Button
          variant="outline"
          className="w-full rounded-md"
          disabled={syncing}
          onClick={() => onSync(providerId)}
        >
          {syncing ? t('syncing') : t('syncThisAccount')}
        </Button>
        {!account.is_default && (
          <Button
            variant="outline"
            className="w-full rounded-md"
            disabled={settingDefault}
            onClick={() => onSetDefault(providerId)}
          >
            <Star className="size-4" />
            {settingDefault ? tCommon('updating') : t('setAsDefault')}
          </Button>
        )}
        <Button
          variant="outline"
          className="w-full rounded-md"
          disabled={disconnecting}
          onClick={() => onDisconnect(providerId)}
        >
          <Link2Off className="size-4" />
          {disconnecting ? t('disconnecting') : t('disconnect')}
        </Button>
      </div>

      <p className="text-success flex items-center gap-1.5 text-xs font-medium">
        <Check className="size-3.5" />
        {t('credentialsStored')}
      </p>
    </>
  );
}
