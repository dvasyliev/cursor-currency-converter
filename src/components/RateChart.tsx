import React, { useEffect, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

type Point = { date: string; rate: number };

type Series = { rates: Record<string, Record<string, number>> };

function localDate(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

type Props = {
  from: string;
  to: string;
};

export default function RateChart({ from, to }: Props) {
  const [points, setPoints] = useState<Point[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const start = new Date();
    start.setDate(start.getDate() - 30);
    setPoints(null);
    setFailed(false);

    async function loadRates() {
      try {
        const res = await fetch(
          `https://api.frankfurter.dev/v1/${localDate(start)}..?from=${from}&to=${to}`,
          { signal: controller.signal }
        );
        if (!res.ok) throw new Error(`Frankfurter error: ${res.status}`);
        const data: Series = await res.json();
        if (controller.signal.aborted) return;
        setPoints(
          Object.entries(data.rates).map(([date, rates]) => ({
            date,
            rate: rates[to],
          }))
        );
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }

    loadRates();
    return () => controller.abort();
  }, [from, to]);

  return (
    <div>
      <h2>Last 30 days</h2>
      {failed && <p>Chart is unavailable</p>}
      {!failed && !points && <p>Loading chart…</p>}
      {!failed && points && (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={points}>
            <CartesianGrid stroke="var(--grid)" />
            <XAxis
              dataKey="date"
              stroke="var(--muted)"
              tick={{ fill: "var(--muted)" }}
            />
            <YAxis
              domain={["auto", "auto"]}
              stroke="var(--muted)"
              tick={{ fill: "var(--muted)" }}
            />
            <Line dataKey="rate" dot={false} stroke="var(--line)" />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
