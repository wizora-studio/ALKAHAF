"use client";

import React from "react";
import type { Currency } from "@/lib/currency";
import { getCurrencySymbol } from "@/lib/pricing-plans";
import { useAutoCurrency } from "@/lib/use-auto-currency";

const SAR_AMOUNT_MAP: Record<number, number> = {
  30: 100,
  40: 130,
  55: 150,
};

export function LocalizedPriceText({
  usdAmount,
  sarAmount,
  prefix = "",
  suffix = "",
  forcedCurrency,
}: {
  usdAmount: number;
  sarAmount?: number;
  prefix?: string;
  suffix?: string;
  forcedCurrency?: Currency;
}) {
  const currency = useAutoCurrency(forcedCurrency);
  const symbol = getCurrencySymbol(currency);
  const amount =
    currency === "SAR" ? (sarAmount ?? SAR_AMOUNT_MAP[usdAmount] ?? 120) : usdAmount;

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
  forcedCurrency,
}: {
  startingPrice: string;
  sarAmount?: number;
  forcedCurrency?: Currency;
}) {
  const match = startingPrice.match(/^(.*?)\$(\d+)(.*)$/);
  if (!match) return <>{startingPrice}</>;
  const [, prefix, rawAmount, suffix] = match;
  return (
    <LocalizedPriceText
      usdAmount={Number(rawAmount)}
      sarAmount={sarAmount}
      prefix={prefix}
      suffix={suffix}
      forcedCurrency={forcedCurrency}
    />
  );
}
