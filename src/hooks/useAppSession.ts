"use client";

import { useSession as useNextAuthSession } from "next-auth/react";
import { DESIGN_MODE } from "@/config/design-mode";
import {
  DEMO_USER_EMAIL,
  DEMO_USER_FULL_NAME,
  DEMO_USER_ID,
  isDemoDevSession,
} from "@/config/demo-user";
import { isDesignMockSessionSuppressed } from "@/lib/design-session-suppress";

/** Stable identity required: hooks like `useAccountBalance` depend on `[session]` - a fresh object each render re-triggers effects infinitely. */
const MOCK_DESIGN_SESSION = {
  data: {
    user: {
      id: DEMO_USER_ID,
      name: DEMO_USER_FULL_NAME,
      email: DEMO_USER_EMAIL,
      image: "",
    },
    expires: "9999-12-31T23:59:59.999Z",
  },
  status: "authenticated" as const,
  update: async () => null,
} as const;

/**
 * App session hook. In dev design mode, use the real NextAuth session when
 * the user is logged in; only fall back to the mock demo session when logged out.
 */
export function useAppSession() {
  const nextAuthSession = useNextAuthSession();

  if (!DESIGN_MODE) return nextAuthSession;

  if (nextAuthSession.status === "loading") {
    return nextAuthSession;
  }

  if (
    nextAuthSession.status === "authenticated" &&
    nextAuthSession.data?.user?.email
  ) {
    return nextAuthSession;
  }

  if (isDesignMockSessionSuppressed()) {
    return nextAuthSession;
  }

  if (typeof window !== "undefined") {
    try {
      const userStr = window.localStorage.getItem("user");
      if (userStr) {
        const cached = JSON.parse(userStr) as { email?: string; id?: string };
        if (cached?.email && !isDemoDevSession(cached)) {
          return nextAuthSession;
        }
      }
    } catch {
      /* ignore */
    }
  }

  return MOCK_DESIGN_SESSION as typeof nextAuthSession;
}
