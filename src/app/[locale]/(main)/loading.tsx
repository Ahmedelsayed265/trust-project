import { getTranslations } from 'next-intl/server';
import { Skeleton } from '@/components/ui/skeleton';

/** Shown the moment a link is clicked, while the page's data loads. */
export default async function MainLoading() {
  const t = await getTranslations('Common');

  return (
    <div
      role="status"
      aria-label={t('loading')}
      className="flex w-full flex-col gap-4 sm:gap-5"
    >
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}
