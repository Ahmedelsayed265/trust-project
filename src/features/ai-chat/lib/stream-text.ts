/*
 * The hosted assistant sends its whole answer at once, so the typing effect is
 * ours. These cut an answer into pieces that are safe to reveal one by one.
 */

/** Words, with a link or a list marker kept whole so half of one never shows. */
export function splitForReveal(text: string): string[] {
  return (
    text.match(
      /\s*(?:(?:#{1,6}|[-*•]|\d+[.)])\s+)?(?:\*\*)?(?:\[[^\]\n]+\]\([^)\s]*\)\S*|\S+)/g,
    ) ?? []
  );
}

/** The first `count` pieces, closing a bold run that is still open. */
export function revealed(pieces: string[], count: number): string {
  const text = pieces.slice(0, count).join('');
  const markers = text.match(/\*\*/g)?.length ?? 0;
  return markers % 2 ? `${text}**` : text;
}
