import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import Favorites from "./Favorites";

function renderFavorites(from = "USD", to = "EUR", onSelect = vi.fn()) {
  return render(<Favorites from={from} to={to} onSelect={onSelect} />);
}

const button = (name: string) => screen.getByRole("button", { name });

describe("Favorites", () => {
  it("toggles Add and Remove", () => {
    renderFavorites();
    expect(screen.getByText("No favorites yet")).toBeInTheDocument();

    fireEvent.click(button("Add EUR to favorites"));
    expect(button("Remove EUR from favorites")).toBeInTheDocument();

    fireEvent.click(button("Remove EUR from favorites"));
    expect(button("Add EUR to favorites")).toBeInTheDocument();
    expect(screen.getByText("No favorites yet")).toBeInTheDocument();
  });

  it("sets To with a saved code", () => {
    localStorage.setItem("favorites", '["GBP"]');
    const onSelect = vi.fn();
    renderFavorites("USD", "EUR", onSelect);

    fireEvent.click(button("GBP"));

    expect(onSelect).toHaveBeenCalledWith("GBP");
  });

  it("puts new codes last", () => {
    localStorage.setItem("favorites", '["GBP"]');
    renderFavorites();

    fireEvent.click(button("Add EUR to favorites"));

    expect(localStorage.getItem("favorites")).toBe('["GBP","EUR"]');
  });

  it("disables the code equal to From", () => {
    localStorage.setItem("favorites", '["USD","GBP"]');
    renderFavorites("USD");

    expect(button("USD")).toBeDisabled();
    expect(button("GBP")).toBeEnabled();
  });

  it.each(["{broken", "null", '{"code":"EUR"}'])(
    "shows an empty list when 'favorites' holds %s",
    (saved) => {
      localStorage.setItem("favorites", saved);
      renderFavorites();

      expect(screen.getByText("No favorites yet")).toBeInTheDocument();
    }
  );
});
