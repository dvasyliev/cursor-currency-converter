import React from "react";

const format = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });

export type HistoryEntry = {
  amount: number;
  from: string;
  to: string;
  total: number;
};

type Props = {
  entries: HistoryEntry[];
  onClear: () => void;
};

export default function History({ entries, onClear }: Props) {
  return (
    <section className="card">
      <h2>History</h2>
      {entries.length === 0 ? (
        <p>No conversions yet</p>
      ) : (
        <ul>
          {entries.map(({ amount, from, to, total }, index) => (
            <li key={index}>
              {format.format(amount)} {from} = {format.format(total)} {to}
            </li>
          ))}
        </ul>
      )}
      <button type="button" onClick={onClear}>
        Clear history
      </button>
    </section>
  );
}
