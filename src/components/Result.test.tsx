import React from "react";
import { describe, it, expect } from "vitest";
import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import Result from "./Result";

describe("Result", () => {
  it("renders formatted output", () => {
    render(<Result amount={1.234} from="USD" to="EUR" total={2.345} />);
    expect(
      screen.getByText(/usd =/i, { selector: ".result" })
    ).toBeInTheDocument();
  });

  it("shows the rate for one unit", () => {
    const { rerender } = render(
      <Result amount={100} from="USD" to="EUR" total={93} />
    );
    expect(screen.getByText("1 USD = 0.93 EUR")).toBeInTheDocument();

    rerender(<Result amount={2} from="EUR" to="JPY" total={346.08} />);
    expect(screen.getByText("1 EUR = 173.04 JPY")).toBeInTheDocument();
  });

  it("shows a small rate without rounding it to 0", () => {
    render(<Result amount={1000} from="IDR" to="EUR" total={0.051} />);
    expect(screen.getByText("1 IDR = 0.000051 EUR")).toBeInTheDocument();
  });

  it("rounds to two fraction digits", () => {
    render(<Result amount={1.2399} from="USD" to="EUR" total={2.996} />);
    expect(screen.getByText(/1.24/i)).toBeInTheDocument();
    // With maximumFractionDigits: 2, 2.996 rounds to 3 without trailing zeros
    expect(screen.getByText(/ 3 /i)).toBeInTheDocument();
  });
});
