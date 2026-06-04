"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { DashboardStack } from "./DashboardStack";
import { DashboardTablet } from "./DashboardTablet";

type DashboardResponsivePageProps = {
  /** xl tier (Tailwind `xl`+, ≥1280px): existing wide layout — parity until promote. */
  xl: ReactNode;
  /** md tier (768–1279px): middle layout; per-page slots. */
  md: ReactNode;
  /** sm tier (below Tailwind `md`, &lt;768px): narrowest layout. */
  sm: ReactNode;
  className?: string;
};

/**
 * Three-tier page wrapper — product names sm / md / xl; CSS gates `md:hidden`, `md:block xl:hidden`, `xl:block`.
 */
export function DashboardResponsivePage({ xl, md, sm, className }: DashboardResponsivePageProps) {
  return (
    <div className={cn("min-h-0 w-full min-w-0", className)}>
      <div className="md:hidden">
        <DashboardStack>{sm}</DashboardStack>
      </div>
      <div className="hidden md:block xl:hidden">
        <DashboardTablet>{md}</DashboardTablet>
      </div>
      <div className="hidden min-h-0 w-full min-w-0 xl:block">{xl}</div>
    </div>
  );
}
