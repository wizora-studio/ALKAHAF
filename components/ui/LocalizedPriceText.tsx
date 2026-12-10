"use client";

import React from "react";
import type { Currency } from "@/lib/currency";
import { getCurrencySymbol, SAR_TO_AED } from "@/lib/pricing-plans";
import { useAutoCurrency } from "@/lib/use-auto-currency";

const SAR_AMOUNT_MAP: Record<number, number> = {
  30: 100,
  40: 130,
  55: 150,
};

// Dirham amounts for the plain USD starting prices, converted from the
// Saudi riyal price (1 SAR = 0.9793 AED). When a sarAmount is given, the
// AED amount is converted from that riyal figure instead.
const AED_AMOUNT_MAP: Record<number, number> = {
  30: 98,
  40: 127,
  55: 147,
};

export function LocalizedPriceText({
  usdAmount,
  sarAmount,
  aedAmount,
  prefix = "",
  suffix = "",
  forcedCurrency,
}: {
  usdAmount: number;
  sarAmount?: number;
  aedAmount?: number;
  prefix?: string;
  suffix?: string;
  forcedCurrency?: Currency;
}) {
  const currency = useAutoCurrency(forcedCurrency);
  const symbol = getCurrencySymbol(currency);
  let amount = usdAmount;
  if (currency === "SAR") {
    amount = sarAmount ?? SAR_AMOUNT_MAP[usdAmount] ?? 120;
  } else if (currency === "AED") {
    amount =
      aedAmount ??
      (sarAmount !== undefined
        ? Math.round(sarAmount * SAR_TO_AED)
        : AED_AMOUNT_MAP[usdAmount] ?? Math.round(120 * SAR_TO_AED));
  }

  return (
    <>
      {prefix}
      {symbol}
      {amount}
      {suffix}
    </>
  );
}

export function LocalizedCourseStartingPrice({
  startingPrice,
  sarAmount,
  aedAmount,
  forcedCurrency,
}: {
  startingPrice: string;
  sarAmount?: number;
  aedAmount?: number;
  forcedCurrency?: Currency;
}) {
  const match = startingPrice.match(/^(.*?)\$(\d+)(.*)$/);
  if (!match) return <>{startingPrice}</>;
  const [, prefix, rawAmount, suffix] = match;
  return (
    <LocalizedPriceText
      usdAmount={Number(rawAmount)}
      sarAmount={sarAmount}
      aedAmount={aedAmount}
      prefix={prefix}
      suffix={suffix}
      forcedCurrency={forcedCurrency}
    />
  );
}
