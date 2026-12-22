import { it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import App from "./App";

vi.mock("./api/fetchCurrencies", () => ({
  fetchCurrencies: vi.fn(async () => ({ USD: "US Dollar", EUR: "Euro" })),
}));

vi.mock("./api/getRates", () => ({
  getRates: vi.fn(async (amount: number, from: string, to: string) => ({
    amount, base: from, date: "2026-12-21", rates: { [to]: amount * 3 },
  })),
}));

it("keeps the result after swap", async () => {
  render(<App />);
  await screen.findAllByRole("option", { name: /USD/ });
  fireEvent.change(screen.getByLabelText(/enter amount/i), { target: { value: "2" } });
  fireEvent.click(screen.getByRole("button", { name: /get exchange rate/i }));
  await screen.findByText("2 USD = 6 EUR", { selector: ".result" });
  fireEvent.click(screen.getByRole("button", { name: /swap currencies/i }));
  expect(await screen.findByText("2 EUR = 6 USD", { selector: ".result" })).toBeInTheDocument();
});
