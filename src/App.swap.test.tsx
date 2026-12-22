import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import "@testing-library/jest-dom";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import App from "./App";

vi.mock("./api/fetchCurrencies", () => ({
  fetchCurrencies: vi.fn().mockResolvedValue({ USD: "US Dollar", EUR: "Euro" }),
}));

vi.mock("./api/getRates", () => ({
  getRates: vi.fn(),
}));

import { fetchCurrencies } from "./api/fetchCurrencies";
import { getRates } from "./api/getRates";

describe("App swap", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    (fetchCurrencies as any).mockResolvedValue({
      USD: "US Dollar",
      EUR: "Euro",
    });
  });

  it("keeps the result on screen after swapping currencies", async () => {
    (getRates as any)
      .mockResolvedValueOnce({
        amount: 1,
        base: "USD",
        rates: { EUR: 2 },
      })
      .mockResolvedValueOnce({
        amount: 1,
        base: "EUR",
        rates: { USD: 0.5 },
      });

    render(<App />);

    await screen.findByLabelText(/from/i);
    fireEvent.click(screen.getByRole("button", { name: /get exchange rate/i }));

    await screen.findByText(/usd =/i);

    fireEvent.click(screen.getByRole("button", { name: /swap currencies/i }));

    await waitFor(() => {
      expect(screen.getByText(/eur =/i)).toBeInTheDocument();
    });
  });
});
