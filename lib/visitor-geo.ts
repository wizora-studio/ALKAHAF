import type { Currency } from "@/lib/currency";

type VisitorGeo = { country: string | null; currency: Currency | null };

// The WhatsApp country selector and pricing mount together. Share their
// request for this document, including when the network has no geo header.
let request: Promise<VisitorGeo | null> | undefined;

export function fetchVisitorGeo() {
  request ??= fetch("/api/geo", { cache: "no-store" })
    .then(async (response): Promise<VisitorGeo | null> =>
      response.ok ? response.json() : null,
    )
    .catch(() => null);
  return request;
}
