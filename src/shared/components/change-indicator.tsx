import { cn } from '@/lib/utils';

export function ChangeIndicator({
  value,
  positive,
  className,
}: {
  value: string;
  positive?: boolean;
  className?: string;
}) {
  return (
    <span
      // Signed values: in an RTL paragraph "+0.28%" would render "0.28%+".
      dir="ltr"
      className={cn(
        'inline-block font-semibold',
        positive === false ? 'text-destructive' : 'text-success',
        className,
      )}
    >
      {value}
    </span>
  );
}
