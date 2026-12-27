import { describe, expect, it } from 'vitest';
import {
  formatMoney,
  formatPct,
  formatPrice,
  formatPriceChange,
  formatSignedMoney,
} from '@/shared/trading/format';

describe('formatMoney', () => {
  it('formats USD values', () => {
    expect(formatMoney(1234.5, 'USD')).toBe('$1,234.50');
  });

  it('treats USDT as USD', () => {
    expect(formatMoney(100, 'USDT')).toBe('$100.00');
  });
});

describe('formatSignedMoney', () => {
  it('prefixes positive values with +', () => {
    expect(formatSignedMoney(25, 'USD')).toBe('+$25.00');
  });

  it('prefixes negative values with -', () => {
    expect(formatSignedMoney(-25, 'USD')).toBe('-$25.00');
  });
});

describe('formatPct', () => {
  it('formats positive percentages with a + sign', () => {
    expect(formatPct(1.25)).toBe('+1.25%');
  });

  it('formats negative percentages without a + sign', () => {
    expect(formatPct(-2.5)).toBe('-2.50%');
  });
});

describe('formatPrice', () => {
  it('keeps cents for prices of $100 or more', () => {
    expect(formatPrice(84717.72)).toBe('$84,717.72');
    expect(formatPrice(333.75)).toBe('$333.75');
  });

  it('shows four decimals under $100', () => {
    expect(formatPrice(1.4923)).toBe('$1.4923');
  });

  it('shows sub-cent movement on sub-dollar prices', () => {
    // "$0.24" would hide every tick smaller than a cent.
    expect(formatPrice(0.2449)).toBe('$0.2449');
    expect(formatPrice(0.00001234)).toBe('$0.000012');
  });
});

describe('formatPriceChange', () => {
  it('uses cents from a dollar up, without padding', () => {
    expect(formatPriceChange(24.07)).toBe('$24.07');
    expect(formatPriceChange(275.99)).toBe('$275.99');
  });

  it('keeps sub-dollar precision without trailing zeros', () => {
    expect(formatPriceChange(0.0034)).toBe('$0.0034');
    expect(formatPriceChange(0.5)).toBe('$0.50');
  });
});
