/** Valores en BD están en BOB; la UI muestra USD. */
export const BOB_PER_USD = 7.5;

export function bobToUsd(bob) {
  if (bob == null || bob === '') return null;
  const n = Number(bob);
  if (Number.isNaN(n)) return null;
  return n / BOB_PER_USD;
}

export function usdToBob(usd) {
  if (usd == null || usd === '') return null;
  const n = Number(usd);
  if (Number.isNaN(n)) return null;
  return Math.round(n * BOB_PER_USD * 100) / 100;
}

export function bobToUsdInput(bob) {
  const usd = bobToUsd(bob);
  if (usd == null || Number.isNaN(usd)) return '';
  return String(Math.round(usd * 100) / 100);
}

export function formatUsdAmount(bob) {
  const usd = bobToUsd(bob);
  if (usd == null || Number.isNaN(usd)) return null;
  if (usd === 0) return null;
  return usd.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: usd >= 100 ? 0 : 2,
    maximumFractionDigits: usd >= 100 ? 0 : 2,
  });
}

export function formatPriceLabel(bob, t) {
  if (bob == null) return null;
  if (Number(bob) === 0) return t('common.free');
  const amount = formatUsdAmount(bob);
  return amount ? t('common.priceFrom', { amount }) : null;
}
