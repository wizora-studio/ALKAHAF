"use client";

import React, { createContext, useContext } from "react";
import { adminHref } from "@/lib/admin-routes";

const SiteCmsContext = createContext<Record<string, string>>({});

function inBuilderPreview() {
  if (window.parent === window || new URLSearchParams(location.search).get("cms_preview") !== "1") return false;
  try {
    return window.parent.location.pathname === adminHref("/builder");
  } catch {
    return false;
  }
}

// Only chat and analytics vary in the editor. Keep the page HTML cacheable.
export function VisitorOnly({ children }: { children: React.ReactNode }) {
  const [visible, setVisible] = React.useState(false);
  React.useEffect(() => {
    if (!inBuilderPreview()) setVisible(true);
  }, []);
  return visible ? children : null;
}

export function SiteCmsProvider({
  initialGlobalSections,
  children,
}: {
  initialGlobalSections?: Record<string, string>;
  children: React.ReactNode;
}) {
  React.useEffect(() => {
    if (!inBuilderPreview()) return;
    document.documentElement.dataset.builderReady = "1";
    window.parent.postMessage("alkahaf:preview-ready", location.origin);
  }, []);

  return (
    <SiteCmsContext.Provider value={initialGlobalSections || {}}>
      {children}
    </SiteCmsContext.Provider>
  );
}

export function useSiteCms(): Record<string, string> {
  return useContext(SiteCmsContext);
}
