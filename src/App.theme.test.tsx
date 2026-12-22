import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import App from "./App";

vi.mock("./api/fetchCurrencies", () => ({
  fetchCurrencies: vi.fn(async () => ({ USD: "US Dollar", EUR: "Euro" })),
}));

vi.mock("./api/getRates", () => ({
  getRates: vi.fn(),
}));

const theme = () => document.documentElement.getAttribute("data-theme");

describe("theme", () => {
  it("starts light when the key is missing", async () => {
    render(<App />);
    await screen.findAllByRole("option", { name: /USD/ });
    expect(theme()).toBe("light");
    expect(
      screen.getByRole("button", { name: "Dark theme" })
    ).toBeInTheDocument();
  });

  it("switches the theme and the button text", async () => {
    render(<App />);
    await screen.findAllByRole("option", { name: /USD/ });
    fireEvent.click(screen.getByRole("button", { name: "Dark theme" }));
    expect(theme()).toBe("dark");
    expect(localStorage.getItem("theme")).toBe("dark");
    fireEvent.click(screen.getByRole("button", { name: "Light theme" }));
    expect(theme()).toBe("light");
  });

  it("uses the saved theme after a reload", async () => {
    localStorage.setItem("theme", "dark");
    render(<App />);
    await screen.findAllByRole("option", { name: /USD/ });
    expect(theme()).toBe("dark");
    expect(
      screen.getByRole("button", { name: "Light theme" })
    ).toBeInTheDocument();
  });
});
