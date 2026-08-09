'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import {
  connectAccountAction,
  disconnectAccountAction,
  getAccountAction,
  setDefaultAccountAction,
  syncAccountsAction,
} from '@/features/accounts/actions/accounts';
import type {
  AccountsListData,
  ConnectedAccount,
  SyncSnapshot,
} from '@/features/accounts/types';

export function useAccountsView(initialData: AccountsListData) {
  const t = useTranslations('Accounts');
  const [accounts, setAccounts] = useState(initialData.accounts);
  const [providers] = useState(initialData.providers);
  const [mode] = useState(initialData.mode);
  const [snapshots, setSnapshots] = useState<Record<string, SyncSnapshot>>({});

  const defaultProviderId =
    accounts.find((account) => account.is_default)?.provider_id ??
    providers[0]?.id ??
    'binance-spot';

  const [selectedId, setSelectedId] = useState(defaultProviderId);
  const [apiKey, setApiKey] = useState('');
  const [apiSecret, setApiSecret] = useState('');
  const [environment, setEnvironment] = useState('paper');
  const [formError, setFormError] = useState<string | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);

  const [connecting, startConnect] = useTransition();
  const [syncing, startSync] = useTransition();
  const [disconnecting, startDisconnect] = useTransition();
  const [settingDefault, startSetDefault] = useTransition();

  const selectedProvider = useMemo(
    () =>
      providers.find((provider) => provider.id === selectedId) ?? providers[0],
    [providers, selectedId],
  );

  const selectedAccount = accounts.find(
    (account) => account.provider_id === selectedId,
  );
  const isConnected = Boolean(selectedAccount?.is_connected);
  const selectedSnapshot = snapshots[selectedId];

  function upsertAccount(next: ConnectedAccount) {
    setAccounts((prev) => {
      const index = prev.findIndex(
        (account) => account.provider_id === next.provider_id,
      );
      if (index === -1) return [...prev, next];
      const copy = [...prev];
      copy[index] = next;
      return copy;
    });
  }

  useEffect(() => {
    let active = true;

    void getAccountAction(selectedId).then((result) => {
      if (!active) return;

      if (!result.ok) {
        if (result.status === 409) {
          setAccounts((prev) =>
            prev.filter((account) => account.provider_id !== selectedId),
          );
          setDetailError(null);
          return;
        }
        setDetailError(result.message);
        return;
      }

      setDetailError(null);
      upsertAccount(result.data);
    });

    return () => {
      active = false;
    };
  }, [selectedId]);

  function handleConnect(event: React.FormEvent) {
    event.preventDefault();
    if (!selectedProvider) return;

    setFormError(null);
    startConnect(async () => {
      const result = await connectAccountAction({
        provider_id: selectedProvider.id,
        api_key: apiKey,
        api_secret: apiSecret,
        environment:
          selectedProvider.id === 'alpaca'
            ? environment
            : (selectedProvider.environments[0] ?? 'live'),
      });

      if (!result.ok) {
        setFormError(result.message);
        toast.error(result.message);
        return;
      }

      upsertAccount(result.data);
      setApiKey('');
      setApiSecret('');
      toast.success(t('toastConnected', { label: result.data.label }));
    });
  }

  function handleSync(providerId?: string) {
    startSync(async () => {
      const result = await syncAccountsAction(
        providerId ? { provider_id: providerId } : undefined,
      );
      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      setAccounts(result.data.accounts);
      setSnapshots((prev) => {
        const next = { ...prev };
        for (const entry of result.data.synced) {
          next[entry.provider_id] = entry.snapshot;
        }
        return next;
      });
      toast.success(t('toastRefreshed'));
    });
  }

  function handleDisconnect(providerId: string) {
    startDisconnect(async () => {
      const result = await disconnectAccountAction(providerId);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      upsertAccount(result.data);
      setSnapshots((prev) => {
        const next = { ...prev };
        delete next[providerId];
        return next;
      });
      toast.success(t('toastDisconnected'));
    });
  }

  function handleSetDefault(providerId: string) {
    startSetDefault(async () => {
      const result = await setDefaultAccountAction(providerId);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      setAccounts(result.data);
      toast.success(t('toastDefaultUpdated'));
    });
  }

  return {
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
  };
}
