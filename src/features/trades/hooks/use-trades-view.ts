'use client';

import {
  useEffect,
  useEffectEvent,
  useMemo,
  useState,
  useTransition,
} from 'react';
import { useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { getSignalsAction } from '@/features/ai-signals/actions/get-signals';
import type { Signal } from '@/features/ai-signals/types';
import { getMarketsAction } from '@/features/markets/actions/get-markets';
import type { MarketSymbol } from '@/features/markets/types';
import {
  getPortfolioAction,
  getPortfolioPositionsAction,
} from '@/features/portfolio/actions/get-portfolio';
import type {
  PortfolioData,
  PortfolioPosition,
} from '@/features/portfolio/types';
import {
  orderSchema,
  type OrderFormValues,
} from '@/features/trades/schemas/order';
import { normalizeTradeSymbol } from '@/features/trades/lib/trade-symbol';
import type { TradesPageData } from '@/features/trades/types';

export function useTradesView(initialData: TradesPageData) {
  const t = useTranslations('Trades');
  const router = useRouter();
  const pathname = usePathname();
  const [tab, setTab] = useState<'trade' | 'positions'>('trade');
  const [providerId, setProviderId] = useState<string | null>(
    initialData.initialProviderId,
  );
  const [markets, setMarkets] = useState(initialData.markets);
  const [portfolio, setPortfolio] = useState<PortfolioData | null>(
    initialData.portfolio,
  );
  const [positions, setPositions] = useState<PortfolioPosition[]>(
    initialData.positions,
  );
  const [signal, setSignal] = useState<Signal | null>(initialData.signal);
  const [portfolioError, setPortfolioError] = useState<string | null>(
    initialData.initialProviderId ? null : t('connectProviderHint'),
  );
  const [loadingPortfolio, startPortfolioLoad] = useTransition();
  const [loadingMarkets, startMarketsLoad] = useTransition();
  const [focusToken, setFocusToken] = useState(0);

  const connectedAccounts = useMemo(
    () => initialData.accounts.filter((account) => account.is_connected),
    [initialData.accounts],
  );

  const selectedAccount =
    connectedAccounts.find((account) => account.provider_id === providerId) ??
    null;

  const scopedMarkets = useMemo(
    () =>
      providerId
        ? markets.filter((item) => item.provider_id === providerId)
        : markets,
    [markets, providerId],
  );

  const form = useForm<OrderFormValues>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      pair: initialData.initialSymbol,
      orderType: 'market',
      side: 'buy',
      amount: '100',
      currency:
        initialData.markets.find(
          (item) => item.symbol === initialData.initialSymbol,
        )?.quote_asset ?? 'USDT',
      percent: 0,
      limitPrice: '',
    },
  });

  const pair = useWatch({ control: form.control, name: 'pair' });
  const selectedMarket =
    scopedMarkets.find((item) => item.symbol === pair) ??
    scopedMarkets[0] ??
    null;

  function syncUrl(nextSymbol: string, nextProviderId: string | null) {
    const params = new URLSearchParams();
    if (nextSymbol) params.set('symbol', nextSymbol);
    if (nextProviderId) params.set('provider_id', nextProviderId);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }

  function refreshPortfolio(nextProviderId: string | null) {
    if (!nextProviderId) {
      setPortfolio(null);
      setPositions([]);
      setPortfolioError(t('connectProviderHint'));
      return;
    }

    startPortfolioLoad(async () => {
      const [portfolioResult, positionsResult] = await Promise.all([
        getPortfolioAction({ provider_id: nextProviderId }),
        getPortfolioPositionsAction(nextProviderId),
      ]);

      if (!portfolioResult.ok) {
        setPortfolio(null);
        setPortfolioError(portfolioResult.message);
      } else {
        setPortfolio(portfolioResult.data);
        setPortfolioError(null);
      }

      if (positionsResult.ok) {
        setPositions(positionsResult.data);
      } else {
        setPositions([]);
      }
    });
  }

  function refreshSignal(symbol: string) {
    void getSignalsAction({
      symbol: normalizeTradeSymbol(symbol),
      status: 'active',
      per_page: 1,
    }).then((result) => {
      if (!result.ok) {
        setSignal(null);
        return;
      }
      setSignal(result.data.items[0] ?? null);
    });
  }

  function applyMarketSelection(
    market: MarketSymbol,
    nextProviderId: string | null = market.provider_id,
  ) {
    form.setValue('pair', market.symbol, { shouldValidate: true });
    form.setValue('currency', market.quote_asset);
    form.setValue('percent', 0);
    syncUrl(market.symbol, nextProviderId);
    refreshSignal(market.symbol);
  }

  function handleSymbolChange(nextSymbol: string) {
    const symbol = normalizeTradeSymbol(nextSymbol);
    const local = scopedMarkets.find((item) => item.symbol === symbol);
    if (local) {
      applyMarketSelection(local, providerId);
      return;
    }

    startMarketsLoad(async () => {
      const probe = await getMarketsAction({
        search: symbol,
        per_page: 50,
        sort: 'volume',
        direction: 'desc',
      });
      if (!probe.ok) {
        toast.error(probe.message);
        return;
      }

      const match = probe.data.items.find(
        (item) =>
          item.is_tradable &&
          normalizeTradeSymbol(item.symbol) === symbol &&
          connectedAccounts.some(
            (account) => account.provider_id === item.provider_id,
          ),
      );

      if (!match) {
        toast.error(t('toastSymbolUnavailable', { symbol }));
        return;
      }

      if (match.provider_id !== providerId) {
        const accountLabel =
          connectedAccounts.find(
            (account) => account.provider_id === match.provider_id,
          )?.label ?? match.provider_id;
        setProviderId(match.provider_id);
        refreshPortfolio(match.provider_id);
        toast.info(
          t('toastSwitchedAccount', { account: accountLabel, symbol }),
        );
      }

      const scoped = await getMarketsAction({
        provider_id: match.provider_id,
        per_page: 50,
        sort: 'volume',
        direction: 'desc',
      });
      if (!scoped.ok) {
        toast.error(scoped.message);
        return;
      }

      const nextMarkets = scoped.data.items.filter((item) => item.is_tradable);
      setMarkets(nextMarkets);
      const nextMarket =
        nextMarkets.find((item) => item.symbol === match.symbol) ?? match;
      applyMarketSelection(nextMarket, match.provider_id);
    });
  }

  function handleProviderChange(nextProviderId: string) {
    setProviderId(nextProviderId);
    syncUrl(pair, nextProviderId);
    refreshPortfolio(nextProviderId);

    startMarketsLoad(async () => {
      const result = await getMarketsAction({
        provider_id: nextProviderId,
        per_page: 50,
        sort: 'volume',
        direction: 'desc',
      });
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      const nextMarkets = result.data.items.filter((item) => item.is_tradable);
      setMarkets(nextMarkets);
      const stillExists = nextMarkets.some((item) => item.symbol === pair);
      if (!stillExists && nextMarkets[0]) {
        applyMarketSelection(nextMarkets[0], nextProviderId);
      } else {
        syncUrl(pair, nextProviderId);
      }
    });
  }

  function handleApplySignal(next: Signal) {
    const symbol = normalizeTradeSymbol(next.symbol);
    handleSymbolChange(symbol);
    form.setValue('side', next.side.toLowerCase() === 'buy' ? 'buy' : 'sell');
    if (next.entry_low != null || next.entry_high != null) {
      form.setValue('orderType', 'limit');
      const mid =
        next.entry_low != null && next.entry_high != null
          ? (next.entry_low + next.entry_high) / 2
          : (next.entry_low ?? next.entry_high ?? next.price);
      form.setValue('limitPrice', String(mid), { shouldValidate: true });
    } else {
      form.setValue('orderType', 'market');
    }
    setTab('trade');
    toast.success(t('toastSignalApplied'));
  }

  function startNewTrade(orderType: 'market' | 'limit' = 'market') {
    const market = selectedMarket;
    const price =
      market?.price != null && market.price > 0 ? String(market.price) : '';

    form.reset({
      pair: market?.symbol ?? initialData.initialSymbol,
      orderType,
      side: 'buy',
      amount: '',
      currency: market?.quote_asset ?? 'USDT',
      percent: 0,
      limitPrice: orderType === 'limit' ? price : '',
    });
    setTab('trade');
    setFocusToken((value) => value + 1);
    toast.success(
      orderType === 'limit' ? t('toastLimitReady') : t('toastMarketReady'),
    );
  }

  const selectedSymbol = selectedMarket?.symbol ?? null;
  const selectedQuote = selectedMarket?.quote_asset;

  const syncTicketToScopedMarket = useEffectEvent(
    (nextSymbol: string, nextQuote: string, nextProviderId: string | null) => {
      form.setValue('pair', nextSymbol, { shouldValidate: true });
      form.setValue('currency', nextQuote);
      form.setValue('percent', 0);
      syncUrl(nextSymbol, nextProviderId);
      refreshSignal(nextSymbol);
    },
  );

  // Keep the ticket on a market that belongs to the active provider.
  useEffect(() => {
    if (!selectedSymbol || selectedSymbol === pair || !selectedQuote) return;
    syncTicketToScopedMarket(selectedSymbol, selectedQuote, providerId);
  }, [selectedSymbol, selectedQuote, pair, providerId]);

  function selectSymbolForTrade(symbol: string) {
    handleSymbolChange(symbol);
    setTab('trade');
  }

  function selectSymbolFromPositions(symbol: string) {
    handleSymbolChange(symbol);
    setTab('trade');
    setFocusToken((value) => value + 1);
  }

  return {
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
  };
}
