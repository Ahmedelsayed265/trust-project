export function formatMoney(
  value: number,
  currency = 'USD',
  options?: Intl.NumberFormatOptions,
) {
  const symbol =
    currency === 'USDT' || currency === 'USD'
      ? 'USD'
      : currency.length === 3
        ? currency
        : 'USD';

  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: symbol === 'USDT' ? 'USD' : symbol,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
      ...options,
    }).format(value);
  } catch {
    return `$${value.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
}

export function formatSignedMoney(value: number, currency = 'USD') {
  const formatted = formatMoney(Math.abs(value), currency);
  if (value > 0) return `+${formatted}`;
  if (value < 0) return `-${formatted.replace('-', '')}`;
  return formatted;
}

export function formatPct(value: number, digits = 2) {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(digits)}%`;
}

/**
 * A market price, with as many decimals as its size needs.
 *
 * `formatMoney` always shows two, which is right for balances and wrong for a
 * quote: ADA at $0.2449 rendered as "$0.24" hides every tick smaller than a
 * cent — on a screen whose whole job is to show the price moving.
 */
export function formatPrice(value: number, currency = 'USD') {
  const abs = Math.abs(value);
  // Venues quote XRP at $1.4923 and ADA at $0.2449: under $100 a cent is
  // too coarse to see the price move.
  const digits = abs === 0 || abs >= 100 ? 2 : abs >= 0.01 ? 4 : 6;

  return formatMoney(value, currency, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

/**
 * A price difference — the "$24.07" under a 24h change.
 *
 * Unlike a live price it is read, not watched, so it does not need fixed
 * decimals to keep its width steady: from a dollar up it is cents, below that
 * it keeps the precision a sub-dollar move needs without trailing zeros.
 */
export function formatPriceChange(value: number, currency = 'USD') {
  const abs = Math.abs(value);
  const max = abs >= 1 ? 2 : abs >= 0.01 ? 4 : 6;

  return formatMoney(value, currency, {
    minimumFractionDigits: 2,
    maximumFractionDigits: max,
  });
}
