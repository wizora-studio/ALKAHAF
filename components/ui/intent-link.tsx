"use client";

import NextLink from "next/link";
import { useEffect, useRef, useState, type ComponentProps } from "react";

// A visible menu or article grid should not fetch every destination. Let
// Next handle deduplication, routing and cache expiry for the chosen link.
export default function IntentLink({
  onPointerEnter, onPointerLeave, onFocus, onBlur, ...props
}: Omit<ComponentProps<typeof NextLink>, "prefetch">) {
  const [intent, setIntent] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <NextLink
      {...props}
      prefetch={intent}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (event.pointerType !== "mouse" || event.defaultPrevented) return;
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setIntent(true), 100);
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
