# Nuro Finance — Responsiveness Plan

Living doc for dashboard layout. **Revisit after Pass A.** Responsiveness is **Pass B** — not in parallel with 5.4.26 UI parity.

**Reference UI:** `Nuro Front End 5.4.26` (design source of truth until Pass A is signed off).

---

## Priority (do not mix passes)

| Pass | Goal | When |
|------|------|------|
| **A — 5.4.26 UI parity** | Match reference visuals, flows, modals, swap/send/receive shell, tokens — **desktop-first at ~1280+** | **Now** |
| **B — Responsiveness** | Stack / wide contract, resize stability, container queries, page templates | **Next major update** — after Pass A |

**Rule:** No Pass B refactors on files still being aligned to 5.4.26. Finish parity on a surface, then lock it before responsive work there.

---

## Master checklist

### Pass A — 5.4.26 UI in place (current work)

- [ ] **Home** — `OverviewVariant3` / hero / transactions match 5.4.26
- [ ] **My Wallet** — balance, swap panel, send/receive in swap shell (not legacy modals), buy onramps, settings menu
- [ ] **My Card** — per 5.4.26 scope for active route (`my-card-1` or agreed canonical)
- [ ] **Cards / Transactions / Settings** — only pages in active nav; match reference where touched
- [ ] **Modals** — design-system shells (glass, H1/H2, close CTA); no full-black overlays
- [ ] **No drive-by** — no reload skeleton experiments, modal edits, or layout-lock unless explicitly requested
- [ ] **Sign-off** — visual compare vs 5.4.26 at **1440px+**, sidebar expanded; list any known gaps

### Pass B — Responsiveness (next major update — blocked until Pass A sign-off)

- [ ] Read **Layout contract** (below) and agree stack vs wide only
- [ ] **Safe lab setup** (see workflow checklist) — do not edit `/dashboard` in place first
- [ ] **Home lab** — `/dashboard/home-responsive` (dev nav only); stack below `xl`, wide Layout 3 at `xl+`
- [ ] **Home promote** — switch `/dashboard` to lab implementation; remove or redirect lab route
- [ ] **My Wallet** — align `ConnectedWalletDashboard` to contract
- [ ] **Cards → Transactions → Settings** — rollout order per page
- [ ] **Container queries** (optional Phase 2) — `@container` on main content
- [ ] **Guardrails** — PR checklist, width toolbar on `ui-component`, 3-width screenshots optional

---

## Git + Pass A (before Pass B)

**Pass B does not require pushing to GitHub first.** Branches are **local** until you choose to push.

Recommended order while 5.4.26 work is still local / unpushed:

1. **Pass A** — keep editing on your current branch (or `main`) until parity sign-off.
2. **Checkpoint (local commit)** — commit Pass A on disk when you’re happy (`5.4.26 parity: wallet, home, …`). Still no push required.
3. **Optional push** — push when you want backup or a PR; not a gate for starting Pass B.
4. **Pass B** — `git checkout -b feat/responsive-home` from that checkpoint; lab route only; merge/push when ready.

If nothing is committed yet, do **one Pass A commit** before Pass B so you can always `git checkout` back to “parity only” without the lab route.

---

## Safe workflow checklist (Pass B only)

Use this so production UI does not break during responsive experiments.

- [ ] Pass A saved as at least one **local commit** (push optional)
- [ ] Work on branch `feat/responsive-*` (never mix Pass B into uncommitted Pass A chaos)
- [ ] **Do not** create `Nuro-Finance-responsive/` duplicate repo — same app, sandbox route only
- [ ] Add route `src/app/[locale]/dashboard/home-responsive/page.tsx`
- [ ] New code under `src/features/dashboard/overview-responsive/` (or `*Responsive` components)
- [ ] Sidebar link **dev only** (`NODE_ENV === 'development'` or `NEXT_PUBLIC_SHOW_RESPONSIVE_LAB=1`) — label e.g. “Home (responsive lab)”
- [ ] Compare side by side: `/dashboard` (Pass A) vs `/dashboard/home-responsive` (Pass B)
- [ ] QA widths: **1100**, **1280**, **1440**, **1920** — sidebar expanded + collapsed
- [ ] Resize down/up 10× — layout restores; no stuck drag order
- [ ] One PR to promote lab → `/dashboard`; delete lab route or redirect like `overview-3`

---

## QA checklist (Pass B PRs)

- [ ] Sidebar expanded and collapsed
- [ ] Viewports: 1100, 1280, 1440, 1920
- [ ] Resize down then back up matches initial wide state
- [ ] No horizontal scroll in main content
- [ ] Chat panel open/closed does not break grid (if applicable)

---

## Layout contract (Pass B — reference)

### Tiers

| Tier | Viewport | Behavior |
|------|----------|----------|
| **Stack** | &lt; 1280px | Single column, fixed vertical order, no drag-reorder |
| **Wide** | ≥ 1280px | 12-col hero, wallet 2fr/1fr, etc. |

### Principles

1. Stack / wide only for v1 — no extra `md:` hero layouts  
2. CSS first — no `matchMedia` for layout unless necessary; reset JS on tier change  
3. `min-h` not fixed `h-[Npx]` on dashboard cards  
4. DnD only at wide; do not persist order across stack ↔ wide  
5. Prefer `@container` on main content (Phase 2) over viewport-only `xl:`

### Page templates (create once in Pass B)

| Template | When |
|----------|------|
| `DashboardStack` | Stack tier |
| `DashboardGrid12` | Wide tier |
| `DashboardSplit` | Wallet-style wide |

### Forbidden without review

- `matchMedia` / `ResizeObserver` for grid layout  
- Fixed heights on dashboard cards  
- Persisting drag order across tiers  
- Framer grid animations on every resize  

### Breakpoints

| Token | px | Use |
|-------|-----|-----|
| `xl` | 1280 | Desktop dashboard grid |
| below `xl` | &lt; 1280 | Stack |

Content column is narrower than viewport (sidebar 240/64 + padding) — container queries are the long-term fix.

---

## Key files

| Area | Path |
|------|------|
| 5.4.26 reference | `../Nuro Front End 5.4.26/` |
| Dashboard shell | `src/app/[locale]/dashboard/layout.tsx` |
| Home (prod) | `src/app/[locale]/dashboard/page.tsx` → `OverviewVariant3` |
| Home hero | `src/features/dashboard/overview/layouts/OverviewVariants/overviewHeroShared.tsx` |
| My Wallet | `src/features/dashboard/my-wallet/ConnectedWalletDashboard.tsx` |
| Tailwind | `tailwind.config.mjs` |
| Pass B lab (when added) | `src/app/[locale]/dashboard/home-responsive/page.tsx` |

---

## Problem notes (why Pass B exists)

- Viewport breakpoints vs narrow content column (sidebar + `px-8`)
- Per-page grid inventing (`sm` / `md` / `xl` mix)
- Fixed heights + JS (`matchMedia`, dnd-kit + `localStorage`) → resize jumps, layout does not snap back
- Home hero worst at widths between ~768–1279px

---

## Decisions log

| Date | Decision |
|------|----------|
| 2026-06-02 | **Pass A first** — 5.4.26 UI parity; responsiveness deferred to Pass B |
| 2026-06-02 | Pass B = stack (&lt;1280) + wide (≥1280) only |
| 2026-06-02 | Pass B via branch + `home-responsive` lab route, not duplicate repo |
| 2026-06-02 | Do not refactor for responsive while a surface is still chasing 5.4.26 |

---

## Out of scope (Pass B v1)

- Mobile bottom nav
- Full-app responsive rewrite in one sprint
- Pixel-perfect every width 768–1279
- New CSS framework
