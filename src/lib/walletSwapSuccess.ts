/** Fired when an on-chain wallet swap confirms (wallet panel or reload flow). */
export const WALLET_SWAP_SUCCESS_EVENT = "nuro:wallet-swap-success";

export const WALLET_ACTIVITY_BUMP_EVENT = "wallet-activity-bump";

export type WalletSwapSuccessDetail = {
  txHash: string;
  sellAmount: string;
  sellSymbol: string;
  buySymbol: string;
  iconSrc?: string;
  chainId?: number;
};

export function emitWalletSwapSuccess(detail: WalletSwapSuccessDetail): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(WALLET_SWAP_SUCCESS_EVENT, { detail }));
  window.dispatchEvent(new CustomEvent(WALLET_ACTIVITY_BUMP_EVENT));
}

export function subscribeWalletSwapSuccess(
  handler: (detail: WalletSwapSuccessDetail) => void,
): () => void {
  if (typeof window === "undefined") return () => {};
  const listener = (e: Event) => {
    const ce = e as CustomEvent<WalletSwapSuccessDetail>;
    if (ce.detail?.txHash) handler(ce.detail);
  };
  window.addEventListener(WALLET_SWAP_SUCCESS_EVENT, listener as EventListener);
  return () => window.removeEventListener(WALLET_SWAP_SUCCESS_EVENT, listener as EventListener);
}
