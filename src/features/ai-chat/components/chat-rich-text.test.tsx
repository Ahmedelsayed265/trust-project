import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ChatRichText } from '@/features/ai-chat/components/chat-rich-text';

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));

describe('ChatRichText', () => {
  it('links to pages of this site and to nothing else', () => {
    const { container } = render(
      <ChatRichText
        text={
          'Open [Accounts](/accounts) or **[BTC](/markets/BTCUSDT)**, [a](https://x.test) [b](//x.test) [c](javascript:alert) [d](/\\\\x.test)'
        }
      />,
    );
    const links = [...container.querySelectorAll('a')];
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/accounts',
      '/markets/BTCUSDT',
    ]);
    expect(container.textContent).toBe('Open Accounts or BTC, a b c d');
  });

  it('renders headings, bullets and bold without the markers', () => {
    const { container } = render(
      <ChatRichText text={'### Risk\n\n- Risk **1%** per trade\nPlain 2*3'} />,
    );
    expect(screen.getByText('1%').tagName).toBe('STRONG');
    expect(container.textContent).toBe('Risk• Risk 1% per tradePlain 2*3');
  });

  it('never turns a reply into markup', () => {
    const { container } = render(
      <ChatRichText text={'<img src=x onerror=alert(1)>'} />,
    );
    expect(container.querySelector('img')).toBeNull();
  });
});
