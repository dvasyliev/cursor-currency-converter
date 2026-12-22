import { describe, it, expect, vi, beforeEach } from "vitest";
import { getRate } from "./getRate";
import { getRates } from "./getRates";

vi.mock("./getRates", () => ({
  getRates: vi.fn(),
}));

describe("getRate", () => {
  beforeEach(() => {
    vi.mocked(getRates).mockReset();
    vi.mocked(getRates).mockImplementation(async (amount, from, to) => ({
      amount,
      base: from,
      date: "2026-12-21",
      rates: { [to]: 0.93 },
    }));
  });

  it("makes one request for the same pair on the same day", async () => {
    await getRate("USD", "EUR", "2026-12-22");
    const second = await getRate("USD", "EUR", "2026-12-22");

    expect(second).toEqual({ rate: 0.93, date: "2026-12-21" });
    expect(getRates).toHaveBeenCalledTimes(1);
  });

  it("makes no request for a different amount of the same pair", async () => {
    const { rate } = await getRate("USD", "EUR", "2026-12-22");
    expect(getRates).toHaveBeenCalledWith(1, "USD", "EUR");

    const cached = await getRate("USD", "EUR", "2026-12-22");
    expect(250 * cached.rate).toBe(250 * rate);
    expect(getRates).toHaveBeenCalledTimes(1);
  });

  it("asks again for the reverse pair", async () => {
    await getRate("USD", "EUR", "2026-12-22");
    await getRate("EUR", "USD", "2026-12-22");

    expect(getRates).toHaveBeenCalledTimes(2);
  });

  it("asks again on a new local day", async () => {
    await getRate("USD", "EUR", "2026-12-22");
    await getRate("USD", "EUR", "2026-12-23");

    expect(getRates).toHaveBeenCalledTimes(2);
  });

  it("uses the cache on a weekend, when the API date is Friday", async () => {
    vi.setSystemTime(new Date(2026, 11, 19, 12)); // Saturday
    vi.mocked(getRates).mockResolvedValue({
      amount: 1,
      base: "USD",
      date: "2026-12-18", // Friday
      rates: { EUR: 0.93 },
    });

    await getRate("USD", "EUR");
    const second = await getRate("USD", "EUR");
    vi.useRealTimers();

    expect(second).toEqual({ rate: 0.93, date: "2026-12-18" });
    expect(getRates).toHaveBeenCalledTimes(1);
  });

  it("an answer without the rate throws and saves nothing", async () => {
    vi.mocked(getRates).mockResolvedValue({
      amount: 1,
      base: "USD",
      date: "2026-12-21",
      rates: {},
    });

    await expect(getRate("USD", "EUR", "2026-12-22")).rejects.toThrow(
      "Target currency not in response"
    );
    expect(localStorage.length).toBe(0);
  });

  it("asks again when the saved record is broken JSON", async () => {
    localStorage.setItem("rates:USD:EUR:2026-12-22", "{broken");

    const { rate } = await getRate("USD", "EUR", "2026-12-22");

    expect(rate).toBe(0.93);
    expect(getRates).toHaveBeenCalledTimes(1);
  });
});
