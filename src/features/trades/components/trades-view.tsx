'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { FormProvider } from 'react-hook-form';
import { History } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AccountSummary } from '@/features/trades/components/account-summary';
import { OpenPositions } from '@/features/trades/components/open-positions';
import { TradeOrderPanel } from '@/features/trades/components/trade-order-panel';
import { TradesViewToolbar } from '@/features/trades/components/trades-view-toolbar';
import { useTradesView } from '@/features/trades/hooks/use-trades-view';
import type { TradesPageData } from '@/features/trades/types';

export function TradesView({ initialData }: { initialData: TradesPageData }) {
  const t = useTranslations('Trades');
  const {
    form,
    tab,
    setTab,
    providerId,
    portfolio,
    positions,
    signal,
    portfolioError,
    loadingPortfolio,
    loadingMarkets,
    focusToken,
    connectedAccounts,
    selectedAccount,
    scopedMarkets,
    selectedMarket,
    handleProviderChange,
    handleApplySignal,
    startNewTrade,
    selectSymbolForTrade,
    selectSymbolFromPositions,
    refreshPortfolio,
  } = useTradesView(initialData);

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-foreground text-xl font-bold tracking-tight sm:text-2xl">
            {t('title')}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {t('description')}
          </p>
        </div>
        <Button
          variant="outline"
          className="w-full rounded-xl sm:w-auto"
          nativeButton={false}
          render={<Link href="/orders" />}
        >
          <History />
          {t('tradeHistory')}
        </Button>
      </div>

      <AccountSummary
        portfolio={portfolio}
        account={selectedAccount}
        loading={loadingPortfolio}
        error={portfolioError}
      />

      <TradesViewToolbar
        tab={tab}
        onTabChange={setTab}
        providerId={providerId}
        connectedAccounts={connectedAccounts}
        selectedAccountLabel={selectedAccount?.label ?? t('allAccounts')}
        selectedMarket={selectedMarket}
        onProviderChange={handleProviderChange}
        onStartNewTrade={startNewTrade}
      />

      <FormProvider {...form}>
        {tab === 'trade' ? (
          <TradeOrderPanel
            markets={scopedMarkets}
            market={selectedMarket}
            providerId={providerId}
            buyingPower={portfolio?.buying_power ?? 0}
            positions={positions}
            currency={portfolio?.currency ?? 'USD'}
            signal={signal}
            focusToken={focusToken}
            onSymbolChange={selectSymbolForTrade}
            onApplySignal={handleApplySignal}
            onPlaced={() => refreshPortfolio(providerId)}
          />
        ) : (
          <OpenPositions
            positions={positions}
            currency={portfolio?.currency ?? 'USD'}
            onSelectSymbol={selectSymbolFromPositions}
          />
        )}
      </FormProvider>

      {loadingMarkets ? (
        <p className="text-muted-foreground text-xs">{t('updatingMarkets')}</p>
      ) : null}
    </div>
  );
}
