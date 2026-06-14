"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import type { User as PrivyUser } from "@privy-io/react-auth";
import { usePrivy, useWallets } from "@privy-io/react-auth";
import { mapPrivyUserToAppUser } from "@/lib/mapPrivyUser";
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

export function shouldSuppressWalletForSession(
  nuroEmail: string | undefined,
  privyUser: PrivyUser | null | undefined,
): boolean {
  if (requiresWalletRelinkClient()) return true;
  if (!nuroEmail || !privyUser) return false;
  const privyEmail = mapPrivyUserToAppUser(privyUser).email.trim().toLowerCase();
  if (isWalletOnlyPrivyEmail(privyEmail)) return false;
  return privyEmail !== nuroEmail.trim().toLowerCase();
}

export function resolveExternalWalletAddress(
  wallets: ReturnType<typeof useWallets>["wallets"],
  user: PrivyUser | null | undefined,
): string {
  const externalWallet = wallets.find(
    (w) => String((w as { connectorType?: string }).connectorType || "") !== "embedded",
  );
  const linked = user?.linkedAccounts ?? [];
  const externalLinkedWalletAddress =
    (linked.find(
      (a) =>
        (a.type === "wallet" || a.type === "smart_wallet") &&
        "address" in a &&
        "walletClientType" in a &&
        a.walletClientType !== "privy",
    )?.address as string | undefined) ||
    (linked.find(
      (a) =>
        (a.type === "wallet" || a.type === "smart_wallet") &&
        "address" in a &&
        typeof a.address === "string" &&
        a.address.startsWith("0x") &&
        (!("walletClientType" in a) ||
          (a as { walletClientType?: string }).walletClientType !== "privy"),
    )?.address as string | undefined) ||
    "";

  return (externalWallet?.address ?? externalLinkedWalletAddress ?? "").trim();
}

/** Header + My Wallet must share this — external wallet only, relink + session gates. */
export function useExternalWalletDisplayAddress() {
  const { data: session } = useSession();
  const { ready, authenticated, user } = usePrivy();
  const { wallets } = useWallets();
  const [relinkTick, setRelinkTick] = useState(0);

  const resolvedAddress = useMemo(
    () => resolveExternalWalletAddress(wallets, user),
    [wallets, user],
  );
  const hasExternalWallet = resolvedAddress.length > 0;

  useEffect(() => {
    if (!hasExternalWallet) return;
    if (requiresWalletRelinkClient()) {
      clearRequireWalletRelinkClient();
      setRelinkTick((v) => v + 1);
    }
  }, [hasExternalWallet]);

  const suppressStaleWallet = shouldSuppressWalletForSession(
    session?.user?.email ?? undefined,
    user,
  );

  const connectedAddress = useMemo(() => {
    void relinkTick;
    if (!authenticated || !ready) return "";
    if (suppressStaleWallet || requiresWalletRelinkClient()) return "";
    const external = wallets.find(
      (w) =>
        w.address?.startsWith("0x") &&
        String((w as { connectorType?: string }).connectorType || "") !== "embedded",
    );
    return (external?.address ?? "").trim();
  }, [authenticated, ready, suppressStaleWallet, wallets, relinkTick]);

  const address = useMemo(() => {
    void relinkTick;
    if (!authenticated || !ready) return "";
    if (suppressStaleWallet || requiresWalletRelinkClient()) return "";
    return connectedAddress || resolvedAddress;
  }, [authenticated, ready, suppressStaleWallet, connectedAddress, resolvedAddress, relinkTick]);

  return {
    address,
    connectedAddress,
    resolvedAddress,
    hasExternalWallet,
    ready,
    authenticated,
    suppressStaleWallet,
  };
}
