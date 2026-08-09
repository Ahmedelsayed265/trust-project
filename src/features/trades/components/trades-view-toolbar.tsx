'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import {
  ChevronDown,
  Link2,
  Plus,
  Rocket,
  SlidersHorizontal,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import type { ConnectedAccount } from '@/features/accounts/types';
import type { MarketSymbol } from '@/features/markets/types';

type TradesViewToolbarProps = {
  tab: 'trade' | 'positions';
  onTabChange: (tab: 'trade' | 'positions') => void;
  providerId: string | null;
  connectedAccounts: ConnectedAccount[];
  selectedAccountLabel: string;
  selectedMarket: MarketSymbol | null;
  onProviderChange: (providerId: string) => void;
  onStartNewTrade: (orderType: 'market' | 'limit') => void;
};

export function TradesViewToolbar({
  tab,
  onTabChange,
  providerId,
  connectedAccounts,
  selectedAccountLabel,
  selectedMarket,
  onProviderChange,
  onStartNewTrade,
}: TradesViewToolbarProps) {
  const t = useTranslations('Trades');
  const tCommon = useTranslations('Common');
  const router = useRouter();

  const tabLabels = {
    trade: t('tabTrade'),
    positions: t('tabPositions'),
  } as const;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="bg-muted flex items-center gap-1 rounded-xl p-1">
        {(['trade', 'positions'] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onTabChange(item)}
            className={cn(
              'rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-colors',
              tab === item
                ? 'bg-card text-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {tabLabels[item]}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="outline"
                className="bg-card h-10 min-w-42 justify-between rounded-[12px]! px-3"
              />
            }
          >
            <span className="truncate">{selectedAccountLabel}</span>
            <ChevronDown className="text-muted-foreground size-4 shrink-0" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-56 rounded-xl">
            <DropdownMenuGroup>
              <DropdownMenuLabel>{t('tradingAccount')}</DropdownMenuLabel>
              {connectedAccounts.length > 0 ? (
                <DropdownMenuRadioGroup
                  value={providerId ?? undefined}
                  onValueChange={(value) => {
                    if (value) onProviderChange(value);
                  }}
                >
                  {connectedAccounts.map((account) => (
                    <DropdownMenuRadioItem
                      key={account.provider_id}
                      value={account.provider_id}
                      className="rounded-lg"
                    >
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate font-medium">
                          {account.label}
                        </span>
                        <span className="text-muted-foreground text-xs capitalize">
                          {account.environment}
                          {account.is_default ? ` · ${tCommon('default')}` : ''}
                        </span>
                      </span>
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              ) : (
                <DropdownMenuItem disabled className="rounded-lg">
                  {t('noConnectedAccounts')}
                </DropdownMenuItem>
              )}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="rounded-lg"
              onClick={() => router.push('/accounts')}
            >
              <Link2 className="size-4" />
              {tCommon('manageAccounts')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                size="icon"
                className="size-10 shrink-0 rounded-[12px]!"
                aria-label={t('newTradeAria')}
              />
            }
          >
            <Plus className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-52 rounded-xl">
            <DropdownMenuGroup>
              <DropdownMenuLabel>{t('startNewTrade')}</DropdownMenuLabel>
              <DropdownMenuItem
                className="rounded-lg"
                onClick={() => onStartNewTrade('market')}
              >
                <Rocket className="size-4" />
                {t('newMarketOrder')}
              </DropdownMenuItem>
              <DropdownMenuItem
                className="rounded-lg"
                onClick={() => onStartNewTrade('limit')}
              >
                <SlidersHorizontal className="size-4" />
                {t('newLimitOrder')}
              </DropdownMenuItem>
            </DropdownMenuGroup>
            {selectedMarket ? (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem disabled className="rounded-lg text-xs">
                  {t('usingMarket', {
                    symbol:
                      selectedMarket.display_symbol || selectedMarket.symbol,
                  })}
                </DropdownMenuItem>
              </>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
