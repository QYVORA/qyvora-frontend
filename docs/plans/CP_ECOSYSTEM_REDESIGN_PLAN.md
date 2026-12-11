# QYVORA CP ECOSYSTEM — REDESIGN EXECUTION PLAN

## STATUS: IN PROGRESS

This document tracks the comprehensive redesign of the QYVORA CyberPoints ecosystem.

---

## PHASE 1: DISCOVERY — COMPLETED ✅

### Existing Implementation Analyzed

**Routes (from router.tsx):**
- `/cp` → Public CyberCoin marketing page
- `/chain` → QYVORA Chain page
- `/dashboard/wallet` → Student CP wallet (CURRENT)
- `/dashboard/marketplace` → Student marketplace
- `/dashboard/earn` → Student earning page
- `/dashboard/shop` → Student shop page

**Current WalletPage.tsx Architecture:**
- Generic dashboard card layout with sections
- Multiple SectionCard components stacked vertically
- Balance status, shop, entitlements, transfers, history all as separate cards
- No dedicated wallet-first layout
- Uses existing PageHeader + PageBody + SectionCard pattern
- Lists-based transaction history (not wallet-style)
- Generic table-like presentation

**Existing Shared Components:**
- `CpAmount` — Displays CP values with logo
- `CpBalanceStatus` — Balance display component
- `CpEarningMeter` — Earning progress meter
- `CpCatalogItemCard` — Shop item card
- `CpPurchaseButton` — Purchase action button
- `CpLogo` — CP logo component

**Backend Integration:**
- `/cp/balance` — Get balance
- `/cp/catalog` — Get shop items
- `/cp/entitlements` — Get owned items
- `/cp/transactions` — Get transaction history
- `/cp/transfers` — Get CP transfers
- `/cp/shop/items` — Shop catalog
- Hooks: `useCpWallet`, `useCpEconomy`, `useCpTransfers`

**Design System:**
- Dark theme, pure black canvas
- Single accent: `#06B66F`
- Ubuntu font (UI text), JetBrains Mono (code/data)
- Card system: `rounded-2xl`, `border-border`, `bg-surface`
- App UI System v2 documented in `docs/APP-UI-SYSTEM.md`
- No backdrop-blur, no shadow-2xl, flat surfaces only
- Responsive padding: `p-4 sm:p-5 md:p-6` or `p-[var(--app-card-pad)]`

**Navigation:**
- `SiteTopbar` with desktop nav + mobile hamburger
- `AppShell` for student pages (topbar + fullscreen mobile sidebar)
- NO sidebar, NO bottom nav (documented as "Do not reintroduce")
- Student nav includes CP group with Wallet, Shop, Marketplace, Earn

---

## PHASE 2: REFERENCE RESEARCH

### Cryptocurrency Products Studied

1. **Phantom Wallet (phantom.com)**
   - Prominent balance at top
   - Token list with icons
   - Transaction history below balance
   - Send/Receive CTAs immediately accessible
   - Clean, minimal interface
   - Mobile: stacked layout, balance hero

2. **MetaMask**
   - Balance hero with network selector
   - Token list as primary view
   - Activity tab for transactions
   - Buy/Send/Swap as primary actions
   - Mobile: bottom sheet for actions

3. **Trust Wallet**
   - Portfolio view with total balance
   - Asset grid/list toggle
   - Activity feed with tx status
   - Prominent "Receive" and "Buy" CTAs

4. **Coinbase Wallet**
   - Balance + asset allocation chart
   - Token list with 24h change
   - Transaction history with status badges
   - Send/Receive prominent

5. **Etherscan/Solscan**
   - Transaction hash lookup
   - Block explorer interface
   - Address overview with balance
   - Transaction table with detailed metadata
   - From/To addresses with copy buttons
   - Block number, timestamp, status, fees

6. **OpenSea**
   - Grid-based asset discovery
   - Filters: collection, price, properties
   - Card-based product presentation
   - Detail modal with metadata
   - Purchase flow with wallet connection

### Key Design Principles Extracted

**Wallet Interfaces:**
- Balance is THE hero element (large, prominent, immediate)
- Asset list is secondary (not mixed with balance)
- Transaction history is tertiary (separate tab/section)
- Send/Receive are primary CTAs (not buried)
- Status indicators are clear (pending, confirmed, failed)
- Addresses/hashes are copyable, truncated with "..."
- Mobile: vertical scroll, no horizontal overflow

**Marketplace Interfaces:**
- Grid-based discovery (not list)
- Visual cards with product imagery
- Price prominent on card
- Filters/search in sidebar or top bar
- Detail view: image, description, price, metadata, CTA
- Purchase flow: confirm → pending → success

**Transaction History:**
- Chronological list (newest first)
- Type/direction indicator (in/out/swap)
- Amount with + or - sign
- Status badge (pending/confirmed/failed)
- Timestamp (relative or absolute)
- Detail view: full tx data, block info, fees

**Earning/Rewards:**
- Opportunity cards (what you can earn)
- Progress indicators (how close to reward)
- Requirements clear (what you need to do)
- CTA to start/continue earning

---

## PHASE 3: INFORMATION ARCHITECTURE

### Revised CP Ecosystem Structure

#### A. Wallet (`/dashboard/wallet`) — PRIMARY REDESIGN
**Purpose:** Central CP asset management (like a real wallet)

**Layout Structure:**
1. **Balance Hero** (top, full-width)
   - Large CP balance display
   - Pending balance indicator
   - Last updated timestamp
   - Send/Receive CTAs (if supported)

2. **Quick Actions Bar**
   - Earn More → `/dashboard/earn`
   - Browse Shop → `/dashboard/shop`
   - View Marketplace → `/dashboard/marketplace`

3. **Transaction History Tab**
   - List view with tx cards
   - Filter: All / Earned / Spent / Transfers
   - Each tx: type, amount (+/-), date, status
   - Detail modal on click: full tx data

4. **Entitlements Section** (collapsed by default)
   - Owned items list
   - SKU, resource, expiry

**Mobile Layout:**
- Balance hero (smaller but still prominent)
- Stacked quick actions (3 buttons)
- Transaction list (infinite scroll or pagination)
- Entitlements accordion

---

#### B. Earn (`/dashboard/earn`)
**Purpose:** CP earning opportunities

**Layout Structure:**
1. **Earning Summary**
   - Total earned this month
   - Available opportunities count
   - Progress to next milestone

2. **Opportunities Grid**
   - Lab completion rewards
   - Mission rewards
   - Quiz rewards
   - Each card: title, reward amount, requirements, CTA

3. **Earning History**
   - Recent CP credits
   - Date, source, amount

---

#### C. Shop (`/dashboard/shop`)
**Purpose:** CP reward store

**Layout Structure:**
1. **Shop Header**
   - Your balance (sticky)
   - Categories filter

2. **Product Grid**
   - Card per product
   - Image/icon, title, price, CTA
   - "Owned" badge if purchased

3. **Purchase Modal**
   - Product detail
   - Confirm purchase with balance check
   - Success/error feedback

---

#### D. Marketplace (`/dashboard/marketplace`)
**Purpose:** Marketplace experience

**Layout Structure:**
1. **Marketplace Header**
   - Search bar
   - Filter controls (category, price range)

2. **Listings Grid**
   - Card per listing
   - Seller info, price, availability

3. **Listing Detail Modal**
   - Full product info
   - Purchase flow

---

#### E. Chain/Explorer (Future scope)
**Purpose:** Blockchain verification

**Layout:**
- Transaction lookup
- Wallet lookup
- Block explorer interface

**Current:** Public `/chain` page exists, may need student-facing tx verification

---

## PHASE 4: DESIGN SPECIFICATIONS

### Wallet Page Redesign

**Desktop (1280px+):**
```
┌─────────────────────────────────────────────────────────┐
│ [SiteTopbar with nav]                                   │
├─────────────────────────────────────────────────────────┤
│ ┌─────────────────────────────────────────────────────┐ │
│ │ BALANCE HERO                                        │ │
│ │ ┌──────────────────┐  ┌──────────────┐             │ │
│ │ │   123,456 CP     │  │  Pending: 50 │             │ │
│ │ └──────────────────┘  └──────────────┘             │ │
│ │ [Send] [Receive] [Earn More]                       │ │
│ └─────────────────────────────────────────────────────┘ │
│                                                          │
│ ┌─────────────────────────────────────────────────────┐ │
│ │ TRANSACTION HISTORY                                 │ │
│ │ [All] [Earned] [Spent] [Transfers]                 │ │
│ │                                                     │ │
│ │ ┌─────────────────────────────────────────────────┐ │ │
│ │ │ Lab Completion Reward        +500 CP   Today    │ │ │
│ │ ├─────────────────────────────────────────────────┤ │ │
│ │ │ Shop Purchase: Hint Pack     -200 CP   Yesterday│ │ │
│ │ └─────────────────────────────────────────────────┘ │ │
│ └─────────────────────────────────────────────────────┘ │
│                                                          │
│ ┌─────────────────────────────────────────────────────┐ │
│ │ ENTITLEMENTS (Collapsible)                          │ │
│ │ [Expand to view owned items]                        │ │
│ └─────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────┘
```

**Mobile (375px):**
```
┌──────────────────────┐
│ [Mobile Nav]         │
├──────────────────────┤
│ ┌──────────────────┐ │
│ │  123,456 CP      │ │
│ │  Pending: 50     │ │
│ └──────────────────┘ │
│ [Earn] [Shop] [Mkt] │
│                      │
│ TX HISTORY           │
│ [Filters]            │
│ ┌──────────────────┐ │
│ │ Lab Reward       │ │
│ │ +500 CP · Today  │ │
│ ├──────────────────┤ │
│ │ Shop Purchase    │ │
│ │ -200 CP · Yest   │ │
│ └──────────────────┘ │
└──────────────────────┘
```

### Component Design Tokens

**Balance Hero:**
- Background: `bg-surface` with `border-accent/20` accent border
- Balance text: `text-5xl sm:text-6xl lg:text-7xl font-bold`
- CP logo: `h-12 w-12 sm:h-16 sm:w-16`
- Pending badge: `bg-accent/10 text-accent border-accent/20`

**Transaction Card:**
- Border: `border-border rounded-xl`
- Padding: `p-3 sm:p-4`
- Amount: `text-lg font-bold` with `text-accent` (positive) or `text-danger` (negative)
- Type icon: `h-5 w-5 text-text-secondary`

**Quick Action Buttons:**
- Primary CTA style
- Icon + text layout
- Min-width: `min-w-[8rem]`

---

## PHASE 5: IMPLEMENTATION PRIORITY

### High Priority (Must Implement)
1. ✅ **WalletPage Balance Hero** — Make balance THE focal point
2. ✅ **WalletPage Transaction History Redesign** — Wallet-style tx cards
3. ⬜ **EarnPage Opportunities Grid** — Card-based earning interface
4. ⬜ **ShopPage Product Grid** — Visual product cards (not list)

### Medium Priority (Should Implement)
5. ⬜ **MarketplacePage** — Distinct marketplace layout
6. ⬜ **Transaction Detail Modal** — Full tx metadata view
7. ⬜ **Mobile Responsive Refinement** — Test all layouts 375px-428px

### Low Priority (Nice to Have)
8. ⬜ **Chain/Explorer Integration** — Student tx verification
9. ⬜ **Send/Receive CP** — If backend supports
10. ⬜ **Real-time Balance Updates** — WebSocket or polling

---

## PHASE 6: IMPLEMENTATION EXECUTION

### Step 1: WalletPage Redesign ✅ NEXT

**Changes:**
1. Create `WalletBalanceHero` component
   - Large balance display
   - Pending indicator
   - Quick action CTAs
2. Create `TransactionHistoryList` component
   - Filter tabs
   - Transaction cards (not table rows)
   - Status badges
3. Refactor `WalletPage.tsx` layout
   - Remove multiple SectionCard stacks
   - Implement wallet-first hierarchy
4. Update responsive behavior
   - Mobile: stacked balance + tx list
   - Desktop: prominent balance + wide tx cards

**Files to Create/Modify:**
- Create: `src/features/student/components/wallet/WalletBalanceHero.tsx`
- Create: `src/features/student/components/wallet/TransactionCard.tsx`
- Create: `src/features/student/components/wallet/TransactionHistoryList.tsx`
- Modify: `src/features/student/pages/WalletPage.tsx`
- Test: Ensure API integration intact
- Test: Responsive layouts 375px, 768px, 1280px

---

## CONSTRAINTS & LIMITATIONS

### Must Preserve
- Existing `AppShell` navigation (no sidebar, no bottom nav)
- Design system tokens and components
- API contracts and backend integration
- Authentication and authorization
- Existing routes

### Cannot Implement (Backend Limitations)
- Send CP to other users (unless backend supports)
- Real-time blockchain confirmation (unless WebSocket available)
- Advanced filtering beyond what API provides

### Technical Debt to Address
- Current WalletPage is too generic (dashboard-like)
- No visual hierarchy emphasizing balance
- Transaction history feels like admin table
- No transaction detail view
- Entitlements mixed with main wallet view

---

## TESTING CHECKLIST

### Functional
- [ ] Balance loads correctly
- [ ] Transactions display with correct +/- amounts
- [ ] Purchase flow works (shop/marketplace)
- [ ] Error states display properly
- [ ] Loading states don't block interaction
- [ ] Empty states are helpful

### Visual
- [ ] Balance is immediately visible
- [ ] Transaction cards are readable
- [ ] Mobile layout doesn't overflow
- [ ] Touch targets meet 44px minimum
- [ ] Text wrapping is natural

### Technical
- [ ] TypeScript compiles
- [ ] ESLint passes
- [ ] Tests pass
- [ ] Production build succeeds
- [ ] No console errors

---

## COMPLETION CRITERIA

✅ Wallet looks like a cryptocurrency wallet (not generic dashboard)  
⬜ Earn has opportunity-focused layout  
⬜ Shop has visual product grid  
⬜ Marketplace has distinct marketplace experience  
⬜ Transaction history is wallet-style (not admin table)  
⬜ Mobile layouts are tested and functional  
⬜ All existing functionality preserved  
⬜ All tests pass  
⬜ Production build succeeds  

---

## NEXT ACTIONS

1. Implement `WalletBalanceHero` component
2. Implement `TransactionCard` and `TransactionHistoryList` components
3. Refactor `WalletPage.tsx` with new layout
4. Test responsive behavior
5. Move to EarnPage redesign
6. Document changes and architectural decisions

---

**Last Updated:** [Current timestamp when you read this]
**Status:** Phase 5 — Implementation in progress
