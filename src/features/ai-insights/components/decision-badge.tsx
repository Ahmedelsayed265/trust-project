'use client';

import { useTranslations } from 'next-intl';
import { ArrowDownRight, ArrowUpRight, Pause } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { AiSide } from '@/features/ai-insights/types';
import { cn } from '@/lib/utils';

const STYLE = {
  buy: { icon: ArrowUpRight, className: 'bg-success/10 text-success' },
  sell: {
    icon: ArrowDownRight,
    className: 'bg-destructive/10 text-destructive',
  },
  hold: { icon: Pause, className: 'bg-muted text-muted-foreground' },
} as const;

export function DecisionBadge({
  signal,
  className,
}: {
  signal: AiSide;
  className?: string;
}) {
  const t = useTranslations('AiInsights');
  const { icon: Icon, className: tone } = STYLE[signal] ?? STYLE.hold;

  return (
    <Badge className={cn('border-0', tone, className)}>
      <Icon />
      {t(`decision.${signal in STYLE ? signal : 'hold'}`)}
    </Badge>
  );
}
