import { Bot } from 'lucide-react';

export function ChatEmptyState({
  greeting,
  suggestions,
  pending,
  onSelect,
}: {
  greeting: string;
  suggestions: string[];
  pending: boolean;
  onSelect: (suggestion: string) => void;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-6">
      <div className="m-auto w-full max-w-2xl space-y-6 text-center">
        <div className="bg-primary/10 text-primary mx-auto flex size-12 items-center justify-center rounded-full">
          <Bot className="size-6" />
        </div>
        <p
          dir="auto"
          className="text-foreground text-base leading-relaxed font-medium text-balance sm:text-lg"
        >
          {greeting}
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              disabled={pending}
              onClick={() => onSelect(suggestion)}
              className="border-border text-foreground hover:bg-muted/60 rounded-2xl border px-4 py-3 text-start text-sm transition-colors disabled:opacity-50"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
