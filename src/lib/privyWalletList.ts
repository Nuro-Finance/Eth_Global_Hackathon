/** Desktop Privy walletList — explicit entries only (no detected_* bulk lists). */
export const NURO_PRIVY_WALLET_LIST_DESKTOP = [
  "uniswap",
  "metamask",
  "coinbase_wallet",
  "wallet_connect_qr",
] as const;

/** Mobile — wallet_connect_qr is desktop-only per Privy; use wallet_connect on phone. */
export const NURO_PRIVY_WALLET_LIST_MOBILE = [
  "uniswap",
  "metamask",
  "coinbase_wallet",
  "wallet_connect",
] as const;

export type NuroPrivyWalletEntry =
  | (typeof NURO_PRIVY_WALLET_LIST_DESKTOP)[number]
  | (typeof NURO_PRIVY_WALLET_LIST_MOBILE)[number];

function isMobilePrivyClient(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
}

export function nuroPrivyWalletList(): NuroPrivyWalletEntry[] {
  return isMobilePrivyClient()
    ? [...NURO_PRIVY_WALLET_LIST_MOBILE]
    : [...NURO_PRIVY_WALLET_LIST_DESKTOP];
}
