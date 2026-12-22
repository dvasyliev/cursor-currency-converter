import React from "react";

type Props = {
  date: string | null;
};

export default function RatesSource({ date }: Props) {
  return (
    <p className="help">
      {date
        ? `Rates published ${date} by the European Central Bank`
        : "Convert to see when the rates were published"}
    </p>
  );
}
