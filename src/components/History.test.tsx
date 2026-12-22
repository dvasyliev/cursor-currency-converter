import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import App from "../App";
import { getRates } from "../api/getRates";

vi.mock("../api/fetchCurrencies", () => ({
  fetchCurrencies: vi.fn(async () => ({ USD: "US Dollar", EUR: "Euro" })),
}));

vi.mock("../api/getRates", () => ({
  getRates: vi.fn(),
}));

async function renderApp() {
  render(<App />);
  await screen.findAllByRole("option", { name: /USD/ });
}

function type(amount: string) {
  fireEvent.change(screen.getByLabelText(/enter amount/i), {
    target: { value: amount },
  });
}

async function convert() {
  fireEvent.click(screen.getByRole("button", { name: /get exchange rate/i }));
  await screen.findByRole("button", { name: /get exchange rate/i });
}

async function swap() {
  fireEvent.click(screen.getByRole("button", { name: /swap currencies/i }));
  await screen.findByRole("button", { name: /get exchange rate/i });
}

const rows = () =>
  screen.queryAllByRole("listitem").map((row) => row.textContent);

describe("History", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getRates).mockImplementation(async (amount, from, to) => ({
      amount,
      base: from,
      date: "2026-12-21",
      rates: { [to]: amount * 3 },
    }));
  });

  it("keeps only the last 5 newest first", async () => {
    await renderApp();
    for (const amount of ["1", "2", "3", "4", "5", "6"]) {
      type(amount);
      await convert();
    }

    expect(rows()).toEqual([
      "6 USD = 18 EUR",
      "5 USD = 15 EUR",
      "4 USD = 12 EUR",
      "3 USD = 9 EUR",
      "2 USD = 6 EUR",
    ]);
  });

  it("gives two rows for the same conversion twice", async () => {
    await renderApp();
    type("10.12345");
    await convert();
    await convert();

    expect(rows()).toEqual([
      "10.12 USD = 30.37 EUR",
      "10.12 USD = 30.37 EUR",
    ]);
  });

  it("adds a row on swap, also before the first conversion", async () => {
    await renderApp();
    await swap();

    expect(rows()).toEqual(["1 EUR = 3 USD"]);
  });

  it.each(["", "0"])(
    "adds no row on swap with the amount '%s'",
    async (amount) => {
      await renderApp();
      type(amount);
      await swap();

      expect(rows()).toEqual([]);
      expect(getRates).not.toHaveBeenCalled();
    }
  );

  it("adds no row when the request fails", async () => {
    vi.mocked(getRates).mockRejectedValue(new Error("boom"));
    await renderApp();
    await convert();
    await screen.findByText("boom");
    await swap();

    expect(rows()).toEqual([]);
  });

  it("empties the list on Clear history", async () => {
    await renderApp();
    await convert();
    fireEvent.click(screen.getByRole("button", { name: "Clear history" }));

    expect(rows()).toEqual([]);
    expect(screen.getByText("No conversions yet")).toBeInTheDocument();
  });

  it.each(["{broken", "null", '{"amount":1}'])(
    "shows an empty list when 'history' holds %s",
    async (saved) => {
      localStorage.setItem("history", saved);
      await renderApp();

      const history = screen.getByRole("heading", { name: "History" });
      expect(
        within(history.parentElement as HTMLElement).getByText(
          "No conversions yet"
        )
      ).toBeInTheDocument();
    }
  );
});
