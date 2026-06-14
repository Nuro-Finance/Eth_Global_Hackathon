/**
 * Resolve wallet / swap token icons from local assets, chain-native defaults,
 * or Alchemy-provided logo URLs. Never fall back to ETH for unknown tokens.
 */

export type WalletTokenIconInput = {
  symbol: string;
  chainId?: number;
  isNative?: boolean;
  logo?: string | null;
};

/** Custom composites (e.g. Base native ETH badge). */
const NATIVE_CHAIN_CUSTOM_ICON: Record<number, string> = {
  8453: "/Base%20Eth.svg",
};

/** Known symbols → /public assets. */
const TOKEN_ICON_BY_SYMBOL: Record<string, string> = {
  eth: "/assets/images/icons/eth.svg",
  weth: "/assets/images/icons/eth.svg",
  usdc: "/assets/images/icons/usdc.svg",
  usdt: "/assets/images/icons/tether.svg",
  dai: "/assets/images/icons/dai.svg",
  wbtc: "/wrapped-bitcoin-wbtc-icon.svg",
  sol: "/assets/images/icons/sol.svg",
  bnb: "/assets/images/icons/bnb.png",
  wbnb: "/assets/images/icons/bnb.png",
  matic: "/assets/images/icons/matic.svg",
  pol: "/assets/images/icons/matic.svg",
  avax: "/assets/images/icons/avax.png",
};

/** Native token icon when symbol map misses (CELO, etc.). */
const NATIVE_CHAIN_ICON: Record<number, string> = {
  1: "/assets/images/icons/eth.svg",
  8453: "/Base%20Eth.svg",
  42161: "/assets/images/icons/eth.svg",
  10: "/assets/images/icons/eth.svg",
  137: "/assets/images/icons/matic.svg",
  43114: "/assets/images/icons/avax.png",
  56: "/assets/images/icons/bnb.png",
  59144: "/assets/images/icons/eth.svg",
  534352: "/assets/images/icons/eth.svg",
  324: "/assets/images/icons/eth.svg",
  130: "/assets/images/icons/eth.svg",
  480: "/assets/images/icons/eth.svg",
  57073: "/assets/images/icons/eth.svg",
  100: "/assets/images/chains/gnosis.svg",
  42220: "/assets/images/chains/celo.svg",
  146: "/assets/images/chains/sonic.svg",
  999: "/assets/images/chains/hyperevm.svg",
  1329: "/assets/images/chains/sei.svg",
};

export function isBaseEthCompositeIconSrc(src?: string): boolean {
  if (!src) return false;
  return src.includes("Base%20Eth.svg") || src.includes("Base Eth.svg");
}

export function resolveWalletTokenIconSrc(input: WalletTokenIconInput): string | undefined {
  const chainId = input.chainId;
  const isNative = Boolean(input.isNative);

  if (isNative && chainId != null) {
    const custom = NATIVE_CHAIN_CUSTOM_ICON[chainId];
    if (custom) return custom;
  }

  const bySymbol = TOKEN_ICON_BY_SYMBOL[input.symbol.trim().toLowerCase()];
  if (bySymbol) return bySymbol;

  const logo = input.logo?.trim();
  if (logo && /^https?:\/\//i.test(logo)) return logo;

  if (isNative && chainId != null) {
    const chainNative = NATIVE_CHAIN_ICON[chainId];
    if (chainNative) return chainNative;
  }

  return undefined;
}
