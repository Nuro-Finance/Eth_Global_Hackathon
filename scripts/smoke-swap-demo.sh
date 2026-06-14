#!/usr/bin/env bash
# Smoke test: Base ETH → USDC swap quote path (Uniswap API primary, 0x fallback)
# Usage: ./scripts/smoke-swap-demo.sh [base_url] [taker_address]
# Example: ./scripts/smoke-swap-demo.sh http://localhost:3000 0x3282...B80c

set -euo pipefail

BASE_URL="${1:-http://localhost:3000}"
TAKER="${2:-0x3282138E88eeD9C0C206E6AC55FEd290DD51B80c}"
AMOUNT="0.001"
CHAIN_ID="8453"

echo "=== Nuro swap smoke test ==="
echo "API:    $BASE_URL"
echo "Pair:   ETH → USDC on Base ($CHAIN_ID)"
echo "Amount: $AMOUNT ETH"
echo ""

fail=0

check_json() {
  local label="$1"
  local url="$2"
  echo "→ $label"
  echo "  GET $url"
  local body
  body=$(curl -sf "$url" 2>/dev/null) || { echo "  ✗ request failed"; fail=1; echo ""; return; }
  echo "$body" | python3 -m json.tool 2>/dev/null | head -20 | sed 's/^/  /'

  if echo "$body" | grep -q 'No swap API key configured\|ZEROX_API_KEY not configured'; then
    echo ""
    echo "  ✗ BLOCKER: no swap API key on server"
    echo "    Option A (hackathon): https://hub.uniswap.org"
    echo "      doppler secrets set UNISWAP_API_KEY=\"YOUR_KEY\" --project nuro-ethglobal --config dev"
    echo "    Option B: https://dashboard.0x.org/create-account"
    echo "      doppler secrets set ZEROX_API_KEY=\"YOUR_KEY\" --project nuro-ethglobal --config dev"
    echo "    Then restart API (pnpm dev:api locally / redeploy prod backend)"
    fail=1
  elif echo "$body" | grep -q '"degraded"[[:space:]]*:[[:space:]]*true'; then
    echo "  ✗ degraded response"
    fail=1
  elif echo "$body" | grep -q '"buyAmountUsd"'; then
    if echo "$body" | grep -q '"source"[[:space:]]*:[[:space:]]*"uniswap"'; then
      echo "  ✓ quote OK (Uniswap Trading API)"
    else
      echo "  ✓ quote OK"
    fi
  elif echo "$body" | grep -q '"to"'; then
    if echo "$body" | grep -q '"source"[[:space:]]*:[[:space:]]*"uniswap"'; then
      echo "  ✓ firm quote OK — Uniswap Universal Router calldata"
    else
      echo "  ✓ firm quote OK (executable tx payload)"
    fi
  else
    echo "  ? unexpected response shape"
    fail=1
  fi
  echo ""
}

check_json "Preview quote (/quote/best)" \
  "$BASE_URL/quote/best?chainId=$CHAIN_ID&sellToken=native&amount=$AMOUNT"

check_json "Firm quote (/quote/swap/firm)" \
  "$BASE_URL/quote/swap/firm?chainId=$CHAIN_ID&sellToken=native&amount=$AMOUNT&taker=$TAKER"

if [[ "$BASE_URL" == "http://localhost:3000" ]]; then
  check_json "Next proxy (/api/quote/best via :2800)" \
    "http://localhost:2800/api/quote/best?chainId=$CHAIN_ID&sellToken=native&amount=$AMOUNT" || true
fi

echo "=== Demo path (manual) ==="
echo "1. Login → /dashboard/my-card-1"
echo "2. Reload → enter 0.001 ETH → Swap on Base"
echo "3. Sign & Swap → confirm in Privy wallet → Basescan hash on success screen"
echo ""

if [[ "$fail" -eq 0 ]]; then
  echo "✓ Smoke test passed — quotes are live. Run the manual wallet sign step next."
  exit 0
else
  echo "✗ Smoke test failed — fix blockers above before demo."
  exit 1
fi
