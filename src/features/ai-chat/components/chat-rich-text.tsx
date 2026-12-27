import { Fragment } from 'react';
import { Link } from '@/i18n/navigation';

/*
 * The hosted assistant answers in light Markdown. This covers what it uses —
 * headings, lists, bold, links — and builds React nodes, never HTML, so nothing
 * in a reply can inject markup. Only links to a path on this site become links;
 * anything else stays as plain text.
 */
const INTERNAL_PATH = /^\/(?![/\\])/;

function inline(text: string): React.ReactNode[] {
  return text
    .split(/(\*\*.+?\*\*|\[[^\]\n]+\]\([^)\s]*\))/g)
    .map((part, index) => {
      const bold = /^\*\*(.+)\*\*$/.exec(part);
      if (bold) return <strong key={index}>{inline(bold[1]!)}</strong>;

      const link = /^\[([^\]]+)\]\(([^)\s]*)\)$/.exec(part);
      if (link) {
        const label = link[1]!.replaceAll('**', '');
        return INTERNAL_PATH.test(link[2]!) ? (
          <Link
            key={index}
            href={link[2]!}
            className="text-primary decoration-primary/40 hover:decoration-primary font-medium underline underline-offset-4"
          >
            <bdi>{label}</bdi>
          </Link>
        ) : (
          <Fragment key={index}>{label}</Fragment>
        );
      }

      return <Fragment key={index}>{part}</Fragment>;
    });
}

/**
 * One direction for the whole reply. Judged line by line, an Arabic answer
 * flips to the left wherever a line opens with a symbol like BTC/USDT.
 */
function direction(text: string) {
  return /[\u0590-\u08FF]/.test(text) ? 'rtl' : 'ltr';
}

export function ChatRichText({ text }: { text: string }) {
  return (
    <div dir={direction(text)} className="space-y-2">
      {text.split('\n').map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) return null;

        const heading = /^#{1,6}\s+(.*)$/.exec(trimmed);
        if (heading) {
          return (
            <p key={index} className="pt-1.5 font-semibold">
              {inline(heading[1]!)}
            </p>
          );
        }

        const bullet = /^[-*•]\s+(.*)$/.exec(trimmed);
        return (
          <p key={index} className={bullet ? 'ps-3' : undefined}>
            {bullet ? <>• {inline(bullet[1]!)}</> : inline(trimmed)}
          </p>
        );
      })}
    </div>
  );
}
