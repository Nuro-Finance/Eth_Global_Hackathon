// ─── UNISWAP TRADING API CLIENT ─────────────────────────────────────────────
//
// ETHGlobal hackathon reload path: Base native ETH → USDC via Uniswap API
// (trade-api.gateway.uniswap.org). Returns preview quotes + executable
// Universal Router calldata for Privy/wagmi signing.
//
// Docs: https://api-docs.uniswap.org/
// Env:  UNISWAP_API_KEY (x-api-key header)

import axios, { AxiosInstance } from 'axios'
import { CONFIG } from './config'

const UNISWAP_API_BASE = 'https://trade-api.gateway.uniswap.org/v1'
export const UNISWAP_NATIVE_TOKEN = '0x0000000000000000000000000000000000000000'
export const UNISWAP_BASE_CHAIN_ID = 8453
export const UNISWAP_BASE_USDC = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913'

let _client: AxiosInstance | null = null

function client(): AxiosInstance | null {
  const apiKey = CONFIG.UNISWAP_API_KEY
  if (!apiKey) return null
  if (_client) return _client
  _client = axios.create({
    baseURL: UNISWAP_API_BASE,
    headers: {
      'x-api-key': apiKey,
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'x-universal-router-version': '2.0',
    },
    timeout: 15_000,
  })
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { instrumentAxios } = require('./helm')
    instrumentAxios(_client, 'uniswap-client')
  } catch { /* skip */ }
  return _client
}

export interface UniswapPreviewResult {
  buyAmountRaw: string
  minBuyAmountRaw: string
  buyAmountUsd: number
  minBuyAmountUsd: number
  slippageBps: number
  routeLabels: string[]
  source: 'uniswap'
}

export interface UniswapFirmResult {
  to: string
  data: string
  value: string
  gas?: string
  buyAmount: string
  minBuyAmount: string
  buyAmountUsd: number
  slippageBps: number
  routeLabels: string[]
  source: 'uniswap'
}

/** Base native ETH → allowlisted output via Uniswap Trading API. */
export function isUniswapBaseNativeSwap(chainId: number, sellIsNative: boolean): boolean {
  return chainId === UNISWAP_BASE_CHAIN_ID && sellIsNative
}

/** @deprecated Use isUniswapBaseNativeSwap — kept for reload call sites. */
export function isUniswapReloadSwap(
  chainId: number,
  sellIsNative: boolean,
  buyTokenSymbol: string,
): boolean {
  return isUniswapBaseNativeSwap(chainId, sellIsNative)
}

function slippagePercent(): number {
  return CONFIG.ZEROX_SLIPPAGE_BPS / 100
}

function extractRouteLabels(quote: Record<string, unknown>): string[] {
  const routeString = typeof quote.routeString === 'string' ? quote.routeString : ''
  if (routeString) {
    const matches = routeString.match(/V[234X]+/gi)
    if (matches?.length) return Array.from(new Set(matches.map((m) => m.toUpperCase())))
  }
  return ['UNISWAP']
}

function parseOutputAmounts(
  quote: Record<string, unknown>,
  buyDecimals: number,
  slippageBps: number,
): { buyAmountRaw: string; minBuyAmountRaw: string; buyAmountUsd: number; minBuyAmountUsd: number } | null {
  const output = quote.output as { amount?: string } | undefined
  const aggregated = quote.aggregatedOutputs as Array<{ amount?: string; minAmount?: string; recipient?: string }> | undefined

  let buyAmountRaw = output?.amount
  if (!buyAmountRaw && aggregated?.length) {
    const swapper = typeof quote.swapper === 'string' ? quote.swapper.toLowerCase() : ''
    const primary =
      aggregated.find((o) => o.recipient?.toLowerCase() === swapper) ?? aggregated[0]
    buyAmountRaw = primary?.amount
  }
  if (!buyAmountRaw) return null

  const buyBn = BigInt(buyAmountRaw)
  const minBuyAmountRaw = (buyBn * BigInt(10_000 - slippageBps)) / BigInt(10_000)
  const buyAmountUsd = Number(buyAmountRaw) / 10 ** buyDecimals
  const minBuyAmountUsd = Number(minBuyAmountRaw) / 10 ** buyDecimals
  return {
    buyAmountRaw,
    minBuyAmountRaw: minBuyAmountRaw.toString(),
    buyAmountUsd,
    minBuyAmountUsd,
  }
}

async function fetchQuote(
  sellAmountRaw: string,
  swapper: string,
  tokenIn: string,
  tokenOut: string,
  chainId: number,
): Promise<Record<string, unknown> | null> {
  const c = client()
  if (!c) return null

  try {
    const res = await c.post('/quote', {
      type: 'EXACT_INPUT',
      amount: sellAmountRaw,
      tokenIn,
      tokenOut,
      tokenInChainId: chainId,
      tokenOutChainId: chainId,
      swapper,
      slippageTolerance: slippagePercent(),
      routingPreference: 'BEST_PRICE',
      generatePermitAsTransaction: false,
      protocols: ['V4', 'V3', 'V2'],
    })
    const body = res.data as { quote?: Record<string, unknown> }
    return body?.quote ?? (res.data as Record<string, unknown>)
  } catch (err: any) {
    const detail = err?.response?.data
      ? JSON.stringify(err.response.data).slice(0, 240)
      : err?.message || err
    console.warn(`[uniswap] quote error chain=${chainId}:`, detail)
    return null
  }
}

async function fetchSwapCalldata(
  quote: Record<string, unknown>,
  permitData?: Record<string, unknown> | null,
): Promise<{ to: string; data: string; value: string; gas?: string } | null> {
  const c = client()
  if (!c) return null

  try {
    const payload: Record<string, unknown> = {
      quote,
      includeGasInfo: true,
      simulateTransaction: false,
      safetyMode: 'SAFE',
      urgency: 'urgent',
    }
    if (permitData) payload.permitData = permitData

    const res = await c.post('/swap', payload)
    const swap = res.data?.swap as {
      to?: string
      data?: string
      value?: string
      gasLimit?: string
    } | undefined
    if (!swap?.to || !swap?.data) return null
    return {
      to: swap.to,
      data: swap.data,
      value: swap.value ?? '0',
      gas: swap.gasLimit,
    }
  } catch (err: any) {
    const detail = err?.response?.data
      ? JSON.stringify(err.response.data).slice(0, 240)
      : err?.message || err
    console.warn('[uniswap] swap calldata error:', detail)
    return null
  }
}

export async function getUniswapPreviewQuote(
  chainId: number,
  sellAmountRaw: string,
  tokenIn: string,
  tokenOut: string,
  buyDecimals: number,
  swapper: string,
): Promise<UniswapPreviewResult | null> {
  const quote = await fetchQuote(sellAmountRaw, swapper, tokenIn, tokenOut, chainId)
  if (!quote) return null

  const slippageBps = CONFIG.ZEROX_SLIPPAGE_BPS
  const amounts = parseOutputAmounts(quote, buyDecimals, slippageBps)
  if (!amounts) return null

  return {
    ...amounts,
    slippageBps,
    routeLabels: extractRouteLabels(quote),
    source: 'uniswap',
  }
}

export async function getUniswapFirmSwap(
  chainId: number,
  sellAmountRaw: string,
  tokenIn: string,
  tokenOut: string,
  buyDecimals: number,
  swapper: string,
): Promise<UniswapFirmResult | null> {
  const c = client()
  if (!c) return null

  try {
    const quoteRes = await c.post('/quote', {
      type: 'EXACT_INPUT',
      amount: sellAmountRaw,
      tokenIn,
      tokenOut,
      tokenInChainId: chainId,
      tokenOutChainId: chainId,
      swapper,
      slippageTolerance: slippagePercent(),
      routingPreference: 'BEST_PRICE',
      generatePermitAsTransaction: false,
      protocols: ['V4', 'V3', 'V2'],
    })
    const quoteBody = quoteRes.data as {
      quote?: Record<string, unknown>
      permitData?: Record<string, unknown> | null
    }
    const quote = quoteBody?.quote ?? (quoteRes.data as Record<string, unknown>)
    if (!quote || typeof quote !== 'object') return null

    const slippageBps = CONFIG.ZEROX_SLIPPAGE_BPS
    const amounts = parseOutputAmounts(quote as Record<string, unknown>, buyDecimals, slippageBps)
    if (!amounts) return null

    const tx = await fetchSwapCalldata(quote as Record<string, unknown>, quoteBody?.permitData)
    if (!tx) return null

    return {
      to: tx.to,
      data: tx.data,
      value: tx.value,
      gas: tx.gas,
      buyAmount: amounts.buyAmountRaw,
      minBuyAmount: amounts.minBuyAmountRaw,
      buyAmountUsd: amounts.buyAmountUsd,
      slippageBps,
      routeLabels: extractRouteLabels(quote as Record<string, unknown>),
      source: 'uniswap',
    }
  } catch (err: any) {
    const detail = err?.response?.data
      ? JSON.stringify(err.response.data).slice(0, 240)
      : err?.message || err
    console.warn(`[uniswap] firm swap error chain=${chainId}:`, detail)
    return null
  }
}

/** Base native ETH → any token preview (wallet swap + reload). */
export async function getUniswapBaseNativePreview(
  sellAmountRaw: string,
  swapper: string,
  tokenOut: string,
  buyDecimals: number,
): Promise<UniswapPreviewResult | null> {
  return getUniswapPreviewQuote(
    UNISWAP_BASE_CHAIN_ID,
    sellAmountRaw,
    UNISWAP_NATIVE_TOKEN,
    tokenOut,
    buyDecimals,
    swapper,
  )
}

/** Base native ETH → any token firm swap. */
export async function getUniswapBaseNativeFirm(
  sellAmountRaw: string,
  swapper: string,
  tokenOut: string,
  buyDecimals: number,
): Promise<UniswapFirmResult | null> {
  return getUniswapFirmSwap(
    UNISWAP_BASE_CHAIN_ID,
    sellAmountRaw,
    UNISWAP_NATIVE_TOKEN,
    tokenOut,
    buyDecimals,
    swapper,
  )
}

/** Base ETH → USDC preview (reload + wallet swap default). */
export async function getUniswapBaseEthUsdcPreview(
  sellAmountRaw: string,
  swapper: string,
): Promise<UniswapPreviewResult | null> {
  return getUniswapBaseNativePreview(sellAmountRaw, swapper, UNISWAP_BASE_USDC, 6)
}

/** Base ETH → USDC firm swap (reload Sign & Swap). */
export async function getUniswapBaseEthUsdcFirm(
  sellAmountRaw: string,
  swapper: string,
): Promise<UniswapFirmResult | null> {
  return getUniswapBaseNativeFirm(sellAmountRaw, swapper, UNISWAP_BASE_USDC, 6)
}
