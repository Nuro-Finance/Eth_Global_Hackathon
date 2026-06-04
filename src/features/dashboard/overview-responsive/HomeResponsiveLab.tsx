"use client";

import dynamic from "next/dynamic";
import { DashboardResponsivePage } from "@/features/dashboard/responsive";

const OverviewVariant3 = dynamic(
  () => import("@/features/dashboard/overview/layouts/OverviewVariants/OverviewVariant3"),
  { ssr: false },
);

function HomeResponsiveTierScaffold({ tier }: { tier: "md" | "sm" }) {
  const label =
    tier === "md"
      ? "md tier (768px–1279px) — build home slots here"
      : "sm tier (below 768px) — build home slots here";

  return (
    <div
      className="rounded-[var(--radius-card)] border border-dashed border-white/15 bg-[var(--color-bg-card)] px-4 py-10 text-center text-[13px] text-[var(--color-text-muted)] sm:rounded-[var(--radius-xl)]"
      data-responsive-tier={tier}
    >
      {label}
    </div>
  );
}

/**
 * Pass B home lab — sm / md / xl tiers. xl matches prod; md and sm are scaffolds.
 */
export function HomeResponsiveLab() {
  return (
    <DashboardResponsivePage
      xl={<OverviewVariant3 />}
      md={<HomeResponsiveTierScaffold tier="md" />}
      sm={<HomeResponsiveTierScaffold tier="sm" />}
    />
  );
}
