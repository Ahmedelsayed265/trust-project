'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { getSignalsAction } from '@/features/ai-signals/actions/get-signals';
import type {
  GetSignalsInput,
  SignalSide,
  SignalStatus,
  SignalStrength,
  SignalsListData,
  SignalsStats,
} from '@/features/ai-signals/types';
import { useRealtime } from '@/shared/realtime';

export function useSignalsList(
  initialData: SignalsListData,
  initialStats: SignalsStats,
  initialSymbol = '',
) {
  const [status, setStatus] = useState<SignalStatus>('active');
  const [side, setSide] = useState<'all' | SignalSide>('all');
  const [strength, setStrength] = useState<'all' | SignalStrength>('all');
  const [symbol, setSymbol] = useState(initialSymbol);
  const [symbolDraft, setSymbolDraft] = useState(initialSymbol);
  const [page, setPage] = useState(1);

  const [items, setItems] = useState(initialData.items);
  const [pagination, setPagination] = useState(initialData.pagination);

  const [loading, setLoading] = useState(false);

  const { signalsVersion } = useRealtime();

  useEffect(() => {
    let active = true;

    void getSignalsAction({
      status,
      side: side === 'all' ? undefined : side,
      strength: strength === 'all' ? undefined : strength,
      symbol: symbol || undefined,
      page,
      per_page: 20,
    } satisfies GetSignalsInput).then((result) => {
      if (!active) return;
      setLoading(false);

      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      setItems(result.data.items);
      setPagination(result.data.pagination);
    });

    return () => {
      active = false;
    };
  }, [status, side, strength, symbol, page, signalsVersion]);

  function showAll() {
    setLoading(true);
    setPage(1);
    setStatus('all');
  }

  function applySymbolFilter(event: React.FormEvent) {
    event.preventDefault();
    const next = symbolDraft.trim();
    // The same symbol again fetches nothing, so nothing would clear the flag.
    if (next !== symbol) setLoading(true);
    setPage(1);
    setSymbol(next);
  }

  function resetPage() {
    setPage(1);
  }

  return {
    status,
    setStatus,
    side,
    setSide,
    strength,
    setStrength,
    symbolDraft,
    setSymbolDraft,
    setPage,
    loading,
    startLoading: () => setLoading(true),
    showAll,
    items,
    // Straight from the server render, which a signal update refreshes.
    stats: initialStats,
    pagination,
    applySymbolFilter,
    resetPage,
  };
}
