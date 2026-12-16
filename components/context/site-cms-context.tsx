"use client";

import React, { createContext, useContext } from "react";

const SiteCmsContext = createContext<Record<string, string>>({});

export function SiteCmsProvider({
  initialGlobalSections,
  children,
}: {
  initialGlobalSections?: Record<string, string>;
  children: React.ReactNode;
}) {
  React.useEffect(() => {
    if (window.parent === window || new URLSearchParams(location.search).get("cms_preview") !== "1") return;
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
