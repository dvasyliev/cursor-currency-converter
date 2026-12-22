import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import RateChart from "./RateChart";
import App from "../App";

vi.mock("../api/fetchCurrencies", () => ({
  fetchCurrencies: vi.fn(async () => ({ USD: "US Dollar", EUR: "Euro" })),
}));

vi.mock("../api/getRates", () => ({
  getRates: vi.fn(),
}));

describe("RateChart", () => {
  it("shows the loading text while the rates load", () => {
    vi.stubGlobal("fetch", () => new Promise(() => {}));
    render(<RateChart from="USD" to="EUR" />);
    expect(screen.getByText("Loading chart…")).toBeInTheDocument();
  });

  it("says the chart is unavailable when the request fails", async () => {
    vi.stubGlobal("fetch", async () => ({ ok: false, status: 503 }));
    render(<RateChart from="USD" to="EUR" />);
    expect(
      await screen.findByText("Chart is unavailable")
    ).toBeInTheDocument();
  });

  it("shows the chart before the first conversion", async () => {
    vi.stubGlobal("fetch", async () => ({
      ok: true,
      json: async () => ({
        rates: {
          "2026-12-18": { EUR: 0.92 },
          "2026-12-21": { EUR: 0.93 },
        },
      }),
    }));
    const { container } = render(<App />);
    await screen.findAllByRole("option", { name: /USD/ });
    expect(
      screen.getByRole("heading", { name: "Last 30 days" })
    ).toBeInTheDocument();
    await vi.waitFor(() =>
      expect(
        container.querySelector(".recharts-responsive-container")
      ).toBeInTheDocument()
    );
    expect(
      screen.getByText(/enter an amount and click convert/i)
    ).toBeInTheDocument();
  });
});
