"use client";

import React from "react";
import type { Currency } from "@/lib/currency";
import { getCurrencySymbol } from "@/lib/pricing-plans";
import { useAutoCurrency } from "@/lib/use-auto-currency";

const SAR_AMOUNT_MAP: Record<number, number> = {
  25: 120,
  30: 140,
  35: 170,
  40: 185,
  45: 200,
  55: 230,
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
  forcedCurrency,
}: {
  startingPrice: string;
  forcedCurrency?: Currency;
}) {
  const match = startingPrice.match(/^(.*?)\$(\d+)(.*)$/);
  if (!match) return <>{startingPrice}</>;
  const [, prefix, rawAmount, suffix] = match;
  return (
    <LocalizedPriceText
      usdAmount={Number(rawAmount)}
      prefix={prefix}
      suffix={suffix}
      forcedCurrency={forcedCurrency}
    />
  );
}
