/**
 * Pass B layout contract — see /responsiveness-plan.md
 *
 * Product tier names (how we talk about layouts):
 *   **sm** — narrowest (&lt;768px, below Tailwind `md`) — NOT Tailwind `sm:` (640px)
 *   **md** — middle (768–1279px, `md` until below `xl`)
 *   **xl** — desktop (≥1280px, Tailwind `xl`+)
 */

export type DashboardLayoutTier = "sm" | "md" | "xl";

/** sm tier: viewport below Tailwind `md` */
export const DASHBOARD_SM_MAX_PX = 767;

/** md tier starts at Tailwind `md` */
export const DASHBOARD_MD_MIN_PX = 768;

/** xl tier starts at Tailwind `xl` */
export const DASHBOARD_XL_MIN_PX = 1280;

/** @deprecated Use DASHBOARD_SM_MAX_PX */
export const DASHBOARD_MOBILE_MAX_PX = DASHBOARD_SM_MAX_PX;

/** @deprecated Use DASHBOARD_MD_MIN_PX */
export const DASHBOARD_TABLET_MIN_PX = DASHBOARD_MD_MIN_PX;

/** @deprecated Use DASHBOARD_XL_MIN_PX */
export const DASHBOARD_DESKTOP_MIN_PX = DASHBOARD_XL_MIN_PX;

/** @deprecated Use DASHBOARD_XL_MIN_PX */
export const DASHBOARD_WIDE_MIN_PX = DASHBOARD_XL_MIN_PX;

/** Fixed gutter between dashboard blocks (Pass B) */
export const DASHBOARD_PASS_B_GUTTER_CLASS = "gap-[16px]";

/** Dev lab route + sidebar link */
export const DASHBOARD_HOME_RESPONSIVE_LAB_PATH = "/dashboard/home-responsive";

export function isResponsiveLabEnabled(): boolean {
  return (
    process.env.NODE_ENV === "development" ||
    process.env.NEXT_PUBLIC_SHOW_RESPONSIVE_LAB === "1"
  );
}
