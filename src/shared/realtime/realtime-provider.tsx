'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useRouter } from 'next/navigation';
import { io, type Socket } from 'socket.io-client';
import { getRealtimeTicketAction } from '@/shared/realtime/get-realtime-ticket';
import { quoteStore, type QuotesFrame } from '@/shared/realtime/quote-store';

export type RealtimeStatus = 'connecting' | 'live' | 'offline';

export type SignalUpdate = {
  id: number;
  symbol: string | null;
  display_symbol: string | null;
  asset_class: string | null;
  side: 'buy' | 'sell';
  strength: string;
  confidence: number;
  status: 'active' | 'expired' | string;
  expires_at: string | null;
};

type RealtimeContextValue = {
  status: RealtimeStatus;
  /** Bumps on every `signals.updated`; key effects on it to refetch. */
  signalsVersion: number;
  lastSignals: SignalUpdate[];
};

const RealtimeContext = createContext<RealtimeContextValue>({
  status: 'offline',
  signalsVersion: 0,
  lastSignals: [],
});

/*
 * One connection per tab, shared by reference count.
 *
 * In development React mounts every effect twice; a socket opened in the
 * first mount and closed in its cleanup logs "closed before the connection is
 * established" on every page load. Holding the socket here and closing it a
 * moment after the last user lets an immediate remount pick it back up.
 */
let shared: {
  socket: Socket;
  refs: number;
  closeTimer: ReturnType<typeof setTimeout> | null;
} | null = null;

function acquireSocket(url: string): Socket {
  if (shared) {
    shared.refs += 1;
    if (shared.closeTimer) clearTimeout(shared.closeTimer);
    shared.closeTimer = null;
    return shared.socket;
  }

  const socket = io(url, {
    transports: ['websocket', 'polling'],
    /*
     * A function, not a value: Socket.IO calls it on every connection
     * attempt, so each reconnect presents a fresh ticket rather than one that
     * expired while the tab sat in the background.
     */
    auth: (cb) => {
      void getRealtimeTicketAction().then((ticket) =>
        cb({ token: ticket ?? '' }),
      );
    },
    reconnectionDelay: 1000,
    reconnectionDelayMax: 10000,
  });

  // Rooms are not restored on reconnect; joining is the client's job, every
  // time — so it lives on `connect`, not after `io()`.
  socket.on('connect', () => socket.emit('subscribe', 'markets'));
  socket.on('quotes.updated', (frame: QuotesFrame) => quoteStore.apply(frame));
  socket.on('connect_error', (error) => {
    // `unauthorized` with a fresh ticket means the session itself is gone;
    // retrying will not fix it. Anything else is the network — keep trying.
    if (error.message === 'unauthorized') socket.disconnect();
  });

  shared = { socket, refs: 1, closeTimer: null };
  return socket;
}

function releaseSocket() {
  if (!shared) return;
  shared.refs -= 1;
  if (shared.refs > 0) return;

  shared.closeTimer = setTimeout(() => {
    shared?.socket.disconnect();
    shared = null;
  }, 1000);
}

/**
 * One socket for the whole signed-in app.
 *
 * Mounted once in the main layout, so navigating between pages keeps the same
 * connection instead of reconnecting on every route.
 */
export function RealtimeProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  // Without a socket URL there is nothing to connect to; say so from the start.
  const [status, setStatus] = useState<RealtimeStatus>(() =>
    !process.env.NEXT_PUBLIC_SOCKET_URL
      ? 'offline'
      : shared?.socket.connected
        ? 'live'
        : 'connecting',
  );
  const [signalsVersion, setSignalsVersion] = useState(0);
  const [lastSignals, setLastSignals] = useState<SignalUpdate[]>([]);
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SOCKET_URL;
    if (!url) return;

    const socket = acquireSocket(url);

    const onConnect = () => setStatus('live');
    const onDisconnect = () => setStatus('connecting');
    const onError = (error: Error) =>
      setStatus(error.message === 'unauthorized' ? 'offline' : 'connecting');
    const onSignals = (frame: { signals: SignalUpdate[] }) => {
      setLastSignals(frame.signals ?? []);
      setSignalsVersion((v) => v + 1);

      // Signal cards are server-rendered with plan-gated detail the socket
      // does not carry, so re-render the page from the API. Debounced: a
      // flurry of updates is one refetch.
      if (refreshTimer.current) clearTimeout(refreshTimer.current);
      refreshTimer.current = setTimeout(() => router.refresh(), 800);
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onError);
    socket.on('signals.updated', onSignals);

    return () => {
      if (refreshTimer.current) clearTimeout(refreshTimer.current);
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onError);
      socket.off('signals.updated', onSignals);
      releaseSocket();
    };
  }, [router]);

  const value = useMemo(
    () => ({ status, signalsVersion, lastSignals }),
    [status, signalsVersion, lastSignals],
  );

  return (
    <RealtimeContext.Provider value={value}>
      {children}
    </RealtimeContext.Provider>
  );
}

export function useRealtime() {
  return useContext(RealtimeContext);
}
