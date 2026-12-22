import React from "react";

type Props = {
  value: string;
  onChange: (value: string) => void;
  maxIntegerDigits?: number; // limit digits before decimal point
  label?: string;
};

export default function AmountInput({
  value,
  onChange,
  maxIntegerDigits = 12,
  label = "Enter Amount",
}: Props) {
  const helpId = "amount-help";
  const errorId = "amount-error";
  const isInvalid = !(Number(value) > 0);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    // allow only digits and a single decimal point
    let cleaned = raw.replace(/[^0-9.]/g, "");
    // keep only first decimal point
    cleaned = cleaned.replace(/(\..*)\./g, "$1");

    const integerPart = cleaned.split(".")[0];
    if (integerPart.length > maxIntegerDigits) {
      // Block updates that exceed the integer digit limit
      return;
    }
    onChange(cleaned);
  };

  return (
    <div>
      <label htmlFor="amount">{label}</label>
      <input
        id="amount"
        type="number"
        inputMode="decimal"
        min={0}
        step={0.01}
        value={value}
        onChange={handleChange}
        className="input"
        placeholder="1"
        aria-describedby={isInvalid ? `${helpId} ${errorId}` : helpId}
        pattern="[0-9]*[.,]?[0-9]*"
      />
      <small id={helpId} className="help">
        Up to {maxIntegerDigits} digits allowed before the decimal point.
      </small>
      {isInvalid && (
        <small id={errorId} className="help" style={{ color: "var(--error)" }}>
          {label} is empty or 0. Enter a number greater than 0, for example 10.
        </small>
      )}
    </div>
  );
}
