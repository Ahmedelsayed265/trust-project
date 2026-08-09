'use client';

import { useTranslations } from 'next-intl';
import { KeyRound, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/shared/components/page-header';
import { AccountConnectForm } from '@/features/accounts/components/account-connect-form';
import { AccountConnectedPanel } from '@/features/accounts/components/account-connected-panel';
import { ProviderCard } from '@/features/accounts/components/provider-card';
import { useAccountsView } from '@/features/accounts/hooks/use-accounts-view';
import type { AccountsListData } from '@/features/accounts/types';

export function AccountsView({
  initialData,
}: {
  initialData: AccountsListData;
}) {
  const t = useTranslations('Accounts');
  const {
    accounts,
    providers,
    mode,
    selectedId,
    setSelectedId,
    selectedProvider,
    selectedAccount,
    selectedSnapshot,
    isConnected,
    apiKey,
    setApiKey,
    apiSecret,
    setApiSecret,
    environment,
    setEnvironment,
    formError,
    detailError,
    connecting,
    syncing,
    disconnecting,
    settingDefault,
    handleConnect,
    handleSync,
    handleDisconnect,
    handleSetDefault,
  } = useAccountsView(initialData);

  return (
    <div className="flex w-full min-w-0 flex-col gap-4 sm:gap-5">
      <PageHeader
        title={t('title')}
        description={t('description')}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {mode && (
              <span className="bg-muted text-muted-foreground rounded-md px-2.5 py-1 text-xs font-medium capitalize">
                {t('mode', { mode })}
              </span>
            )}
            <Button
              variant="outline"
              className="rounded-md"
              disabled={syncing}
              onClick={() => handleSync()}
            >
              {syncing ? t('syncing') : t('syncNow')}
            </Button>
          </div>
        }
      />

      {(formError || detailError) && (
        <div className="border-destructive/30 bg-destructive/5 text-destructive flex items-start gap-2 rounded-[12px] border px-4 py-3 text-sm">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" />
          <p>{formError ?? detailError}</p>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(280px,360px)]">
        <div className="space-y-3">
          {providers.map((provider) => (
            <ProviderCard
              key={provider.id}
              provider={provider}
              account={accounts.find(
                (item) => item.provider_id === provider.id,
              )}
              active={selectedId === provider.id}
              onSelect={() => setSelectedId(provider.id)}
            />
          ))}
        </div>

        {selectedProvider && (
          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <KeyRound className="text-primary size-4" />
                {selectedProvider.display_name}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isConnected && selectedAccount ? (
                <AccountConnectedPanel
                  account={selectedAccount}
                  snapshot={selectedSnapshot}
                  providerId={selectedId}
                  syncing={syncing}
                  settingDefault={settingDefault}
                  disconnecting={disconnecting}
                  onSync={handleSync}
                  onSetDefault={handleSetDefault}
                  onDisconnect={handleDisconnect}
                />
              ) : (
                <AccountConnectForm
                  provider={selectedProvider}
                  apiKey={apiKey}
                  apiSecret={apiSecret}
                  environment={environment}
                  connecting={connecting}
                  onApiKeyChange={setApiKey}
                  onApiSecretChange={setApiSecret}
                  onEnvironmentChange={setEnvironment}
                  onSubmit={handleConnect}
                />
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
