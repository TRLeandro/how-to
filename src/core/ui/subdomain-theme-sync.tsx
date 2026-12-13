"use client";

import { useEffect } from "react";
import type { SubdomainKey } from "@/core/subdomains/types";

export function SubdomainThemeSync({ subdomain }: { subdomain: SubdomainKey }) {
  useEffect(() => {
    document.documentElement.setAttribute("data-subdomain", subdomain);
    return () => {
      document.documentElement.setAttribute("data-subdomain", "hub");
    };
  }, [subdomain]);

  return null;
}
