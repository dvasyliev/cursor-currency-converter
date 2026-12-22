import React from "react";
import AmountInput from "./components/AmountInput";
import CurrencySelect from "./components/CurrencySelect";
import SwapButton from "./components/SwapButton";
import Result from "./components/Result";
import History from "./components/History";
import Favorites from "./components/Favorites";
import { useConverter } from "./hooks/useConverter";

function App() {
  const {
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
    currencies,
    history,
    isValidAmount,
    handleConvert,
    handleSwap,
    clearHistory,
  } = useConverter();

  return (
    <div className="app-root">
      <div className="card">
        <h1>Currency Converter</h1>

        <AmountInput value={amount} onChange={setAmount} />

        <div className="row">
          <CurrencySelect
            id="from"
            label="From"
            value={from}
            onChange={setFrom}
            currencies={currencies}
            disabledCodes={[to]}
          />
          <SwapButton onClick={handleSwap} />
          <CurrencySelect
            id="to"
            label="To"
            value={to}
            onChange={setTo}
            currencies={currencies}
            disabledCodes={[from]}
          />
        </div>

        {error && (
          <p className="result" style={{ color: "#b91c1c" }}>
            {error}
          </p>
        )}
        {loading && <p className="result">Fetching latest rate…</p>}
        {!hasConverted && !loading && !error && (
          <p className="result" style={{ color: "#666" }}>
            Enter an amount and click convert to see the result.
          </p>
        )}
        {total != null && !loading && !error && hasConverted && (
          <Result amount={Number(amount)} from={from} to={to} total={total} />
        )}

        <button
          className="btn-primary"
          onClick={handleConvert}
          disabled={!isValidAmount || loading}
        >
          {loading ? "Loading…" : "Get Exchange Rate"}
        </button>
      </div>

      <History entries={history} onClear={clearHistory} />
      <Favorites from={from} to={to} onSelect={setTo} />
    </div>
  );
}

export default App;
