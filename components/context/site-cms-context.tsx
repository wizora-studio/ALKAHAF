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
  return (
    <SiteCmsContext.Provider value={initialGlobalSections || {}}>
      {children}
    </SiteCmsContext.Provider>
  );
}

export function useSiteCms(): Record<string, string> {
  return useContext(SiteCmsContext);
}
