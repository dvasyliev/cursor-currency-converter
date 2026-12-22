import React from "react";

const format = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
// A weak currency has a tiny rate: keep 2 significant digits, so it never reads 0.
const smallRate = new Intl.NumberFormat(undefined, {
  maximumSignificantDigits: 2,
});

type Props = {
  amount: number;
  from: string;
  to: string;
  total: number;
};

export default function Result({ amount, from, to, total }: Props) {
  const rate = total / amount;

  return (
    <>
      <p className="result" aria-live="polite">
        {format.format(amount)} {from} = {format.format(total)} {to}
      </p>
      <p className="rate">
        1 {from} = {(rate < 1 ? smallRate : format).format(rate)} {to}
      </p>
    </>
  );
}
