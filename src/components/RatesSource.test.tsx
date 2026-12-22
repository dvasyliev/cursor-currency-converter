import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import App from "../App";

vi.mock("../api/fetchCurrencies", () => ({
  fetchCurrencies: vi.fn(async () => ({ USD: "US Dollar", EUR: "Euro" })),
}));

vi.mock("../api/getRates", () => ({
  getRates: vi.fn(async (amount: number, from: string, to: string) => ({
    amount,
    base: from,
    date: "2026-12-21",
    rates: { [to]: amount * 3 },
  })),
}));

const placeholder = "Convert to see when the rates were published";
const published = "Rates published 2026-12-21 by the European Central Bank";

async function renderApp() {
  render(<App />);
  await screen.findAllByRole("option", { name: /USD/ });
}

describe("RatesSource", () => {
  it("shows the placeholder before the first conversion and the date after it", async () => {
    await renderApp();
    expect(screen.getByText(placeholder)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /get exchange rate/i }));
    expect(await screen.findByText(published)).toBeInTheDocument();
  });

  it("keeps the date when the amount changes", async () => {
    await renderApp();
    fireEvent.click(screen.getByRole("button", { name: /get exchange rate/i }));
    await screen.findByText(published);
    fireEvent.change(screen.getByLabelText(/enter amount/i), {
      target: { value: "5" },
    });
    expect(screen.getByText(published)).toBeInTheDocument();
  });
});
