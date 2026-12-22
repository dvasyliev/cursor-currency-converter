import React, { useMemo, useState } from "react";
import { fetchCurrencies } from "../api/fetchCurrencies";
import { getRates } from "../api/getRates";
import { makeFlagFromCurrency } from "../utils/makeFlagFromCurrency";
import { convertAmount } from "../utils/convertAmount";
import type { HistoryEntry } from "../components/History";

const HISTORY_SIZE = 5;

function loadHistory(): HistoryEntry[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem("history") ?? "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export function useConverter() {
  const [amount, setAmount] = useState<string>("1");
  const [from, setFrom] = useState<string>("USD");
  const [to, setTo] = useState<string>("EUR");
  const [total, setTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasConverted, setHasConverted] = useState(false);
  const [ratesDate, setRatesDate] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>(loadHistory);
  const [currencies, setCurrencies] = useState<
    { code: string; name: string; flag?: string }[]
  >([]);

  React.useEffect(() => {
    const controller = new AbortController();
    async function loadSymbols() {
      try {
        const data = await fetchCurrencies(controller.signal);
        const list = Object.entries(data)
          .map(([code, name]) => ({
            code,
            name,
            flag: makeFlagFromCurrency(code),
          }))
          .sort((a, b) => a.code.localeCompare(b.code));
        setCurrencies(list);
        const codes = list.map((c) => c.code);
        if (!codes.includes(from) || !codes.includes(to) || from === to) {
          setFrom(codes[0]);
          setTo(codes.find((c) => c !== codes[0]) || codes[0]);
        }
      } catch (e) {
        // keep silent
      }
    }
    loadSymbols();
    return () => controller.abort();
  }, []);

  // Clear result and errors when amount/from/to changes
  React.useEffect(() => {
    setTotal(null);
    setError(null);
    setHasConverted(false);
  }, [amount, from, to]);

  React.useEffect(() => {
    localStorage.setItem("history", JSON.stringify(history));
  }, [history]);

  const isValidAmount = useMemo(() => {
    const n = Number(amount);
    return Number.isFinite(n) && n > 0;
  }, [amount]);

  const addToHistory = (entry: HistoryEntry) => {
    setHistory((entries) => [entry, ...entries].slice(0, HISTORY_SIZE));
  };

  const handleConvert = async () => {
    if (!isValidAmount) return;
    setError(null);
    setLoading(true);
    try {
      const data = await getRates(Number(amount), from, to);
      const { total } = convertAmount(Number(amount), data.rates[to]);
      setTotal(total);
      setRatesDate(data.date);
      setHasConverted(true);
      addToHistory({ amount: Number(amount), from, to, total });
    } catch (e: any) {
      setError(e?.message || "Failed to fetch rate");
      setTotal(null);
      setHasConverted(true);
    } finally {
      setLoading(false);
    }
  };

  const handleSwap = async () => {
    setFrom(to);
    setTo(from);
    if (isValidAmount) {
      try {
        setLoading(true);
        const data = await getRates(Number(amount), to, from);
        const { total: swapped } = convertAmount(
          Number(amount),
          data.rates[from]
        );
        setTotal(swapped);
        setRatesDate(data.date);
        setError(null);
        setHasConverted(true);
        addToHistory({ amount: Number(amount), from: to, to: from, total: swapped });
      } catch (e: any) {
        setError(e?.message || "Failed to fetch rate");
        setTotal(null);
      } finally {
        setLoading(false);
      }
    }
  };

  const clearHistory = () => setHistory([]);

  return {
    amount,
    setAmount,
    from,
    setFrom,
    to,
    setTo,
    total,
    loading,
    error,
    hasConverted,
    ratesDate,
    currencies,
    history,
    isValidAmount,
    handleConvert,
    handleSwap,
    clearHistory,
  };
}
