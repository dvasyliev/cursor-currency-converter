import { getRates } from "./getRates";

type CachedRate = { rate: number; date: string };

export function localDate(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function cacheKey(from: string, to: string, day: string): string {
  return `rates:${from}:${to}:${day}`;
}

function readCache(key: string): CachedRate | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

export async function getRate(
  from: string,
  to: string,
  today = localDate()
): Promise<CachedRate> {
  const key = cacheKey(from, to, today);
  const cached = readCache(key);
  if (cached) return cached;

  const data = await getRates(1, from, to);
  if (typeof data.rates[to] !== "number") {
    throw new Error("Target currency not in response");
  }
  const record = { rate: data.rates[to], date: data.date };
  localStorage.setItem(key, JSON.stringify(record));
  return record;
}
