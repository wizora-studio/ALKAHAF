"use client";

import NextLink from "next/link";
import { useEffect, useRef, useState, type ComponentProps } from "react";

// A visible menu or article grid should not fetch every destination. Let
// Next handle deduplication, routing and cache expiry for the chosen link.
export default function IntentLink({
  onPointerEnter, onPointerLeave, onFocus, onBlur, onClick, warm = false, ...props
}: Omit<ComponentProps<typeof NextLink>, "prefetch"> & { warm?: boolean }) {
  const [intent, setIntent] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <NextLink
      {...props}
      prefetch={warm || intent}
      onClick={(event) => {
        // Don't start a speculative route fetch during the actual navigation.
        window.clearTimeout(timer.current);
        setIntent(false);
        onClick?.(event);
      }}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (warm || event.pointerType !== "mouse" || event.defaultPrevented) return;
        window.clearTimeout(timer.current);
        // Short hovers often turn into a click before Next can fetch even
        // the route tree. Reserve prefetch for a deliberate pause.
        timer.current = window.setTimeout(() => setIntent(true), 450);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        window.clearTimeout(timer.current);
        setIntent(false);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        if (event.currentTarget.matches(":focus-visible")) setIntent(true);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        setIntent(false);
      }}
    />
  );
}
