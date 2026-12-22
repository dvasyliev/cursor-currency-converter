export async function getRates(amount: number, from: string, to: string) {
  const url = new URL("https://api.frankfurter.dev/v1/latest");
  url.searchParams.set("amount", String(amount));
  url.searchParams.set("from", from);
  url.searchParams.set("to", to);
  const res = await fetch(url.toString(), { cache: "no-cache" });
  if (!res.ok) {
    throw new Error(`Frankfurter error: ${res.status}`);
  }
  const data: { amount: number; base: string; date: string; rates: Record<string, number> } = await res.json();
  return data;
}
