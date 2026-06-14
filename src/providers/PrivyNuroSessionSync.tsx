"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { usePrivy, useWallets } from "@privy-io/react-auth";
import { mapPrivyUserToAppUser } from "@/lib/mapPrivyUser";
import { resolveExternalWalletAddress } from "@/lib/privyExternalWallet";
import {
  clearRequireWalletRelinkClient,
  requiresWalletRelinkClient,
} from "@/lib/welcome-onboarding";

function isWalletOnlyPrivyEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  return (
    normalized.startsWith("privy_") ||
    normalized.endsWith("@privy.local") ||
    normalized.endsWith("@telegram.local")
  );
}

function hasLinkedWalletAccount(user: ReturnType<typeof usePrivy>["user"]): boolean {
  return Boolean(
    user?.linkedAccounts?.some(
      (a) =>
        (a.type === "wallet" || a.type === "smart_wallet") &&
        "address" in a &&
        typeof a.address === "string" &&
        a.address.length > 0,
    ),
  );
}

/**
 * Privy persists its own session in the browser independently of NextAuth.
 * After email/password signup, a stale Privy wallet session can still look
 * "connected" in the header even though it belongs to a prior account.
 *
 * Email Nuro session + wallet-only Privy (after onboarding connect) is
 * intentional — do not treat that as a mismatch or force-logout it.
 */
export default function PrivyNuroSessionSync() {
  const { data: session, status } = useSession();
  const { ready, authenticated, user, logout } = usePrivy();
  const { wallets } = useWallets();
  const logoutInFlightRef = useRef(false);

  const externalAddress = resolveExternalWalletAddress(wallets, user);
  const hasExternalWallet = Boolean(externalAddress);
  const linkedWalletAccount = hasLinkedWalletAccount(user);

  useEffect(() => {
    if (hasExternalWallet || linkedWalletAccount) {
      clearRequireWalletRelinkClient();
    }
  }, [hasExternalWallet, linkedWalletAccount]);

  useEffect(() => {
    if (status === "unauthenticated") {
      logoutInFlightRef.current = false;
      return;
    }
    if (!ready || status !== "authenticated") return;

    const nuroEmail = session?.user?.email?.trim().toLowerCase();
    if (!nuroEmail) return;
    if (logoutInFlightRef.current) return;

    // Fresh signup: clear stale Privy session before the user connects a wallet.
    // Wait until linkedAccounts are visible — wallets[] can hydrate later.
    const forceLogoutForFreshSignup =
      requiresWalletRelinkClient() &&
      authenticated &&
      Boolean(user) &&
      !hasExternalWallet &&
      !linkedWalletAccount;

    if (!forceLogoutForFreshSignup && (!authenticated || !user)) {
      return;
    }

    if (!forceLogoutForFreshSignup) {
      const privyEmail = mapPrivyUserToAppUser(user!).email.trim().toLowerCase();
      // Wallet-only Privy alongside email Nuro session is expected after onboarding connect.
      const mismatch =
        !isWalletOnlyPrivyEmail(privyEmail) && privyEmail !== nuroEmail;
      if (!mismatch) return;
    }

    logoutInFlightRef.current = true;
    void logout()
      .catch(() => {})
      .finally(() => {
        logoutInFlightRef.current = false;
      });
  }, [
    ready,
    authenticated,
    user,
    logout,
    session?.user?.email,
    status,
    hasExternalWallet,
    linkedWalletAccount,
  ]);

  return null;
}
