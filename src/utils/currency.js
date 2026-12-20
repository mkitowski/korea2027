const RATE_URL = 'https://api.frankfurter.app/latest?from=PLN&to=KRW';
const RATE_STORAGE_KEY = 'korea_krw_rate_v1';

export const DEFAULT_KRW_PER_PLN = 360;

export function loadCachedRate() {
  try {
    const raw = localStorage.getItem(RATE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Number(parsed.rate) > 0) return parsed;
  } catch {
    // ignore invalid cache
  }
  return null;
}

export function saveCachedRate(rate, date) {
  try {
    localStorage.setItem(RATE_STORAGE_KEY, JSON.stringify({ rate, date }));
  } catch {
    // ignore storage quota errors
  }
}

export async function fetchKrwRate() {
  if (typeof fetch !== 'function') return null;
  const res = await fetch(RATE_URL);
  if (!res.ok) throw new Error('Rate fetch failed');
  const data = await res.json();
  const rate = Number(data?.rates?.KRW);
  if (!(rate > 0)) return null;
  const date = data.date || 'live';
  saveCachedRate(rate, date);
  return { rate, date };
}

export function toPln(amount, currency, krwPerPln) {
  const num = Number(amount) || 0;
  if (currency === 'KRW') {
    return krwPerPln > 0 ? num / krwPerPln : 0;
  }
  return num;
}
