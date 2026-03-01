# DeepVu Dashboard — Architecture & Frontend Reference

> **Purpose**: This document describes the frontend architecture, component design, data flow, and integration patterns with the DeepVu API backend.

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [Tech Stack](#2-tech-stack)
3. [Application Architecture](#3-application-architecture)
4. [Component Hierarchy](#4-component-hierarchy)
5. [Data Flow](#5-data-flow)
6. [Authentication](#6-authentication)
7. [Dashboard Rendering](#7-dashboard-rendering)
8. [Hooks](#8-hooks)
9. [Design System](#9-design-system)
10. [Testing Strategy](#10-testing-strategy)
11. [Tab Component Reference](#11-tab-component-reference)

---

## 1. System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                  DeepVu Dashboard (React)                    │
│                                                             │
│  Next.js 16 App Router                                      │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  /login          → Dev login (JWT generation)         │   │
│  │  /dashboard      → Main dashboard (config-driven)     │   │
│  │  /api/dev-login  → Server route (RS256 JWT signing)   │   │
│  └──────────────────────────────────────────────────────┘   │
│                           │                                  │
│              fetchWithAuth (Bearer + X-Tenant-ID)           │
│                           │                                  │
└───────────────────────────┼──────────────────────────────────┘
                            │ HTTPS
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    DeepVu API (FastAPI)                      │
│                                                             │
│  GET  /api/v1/dashboards  → Dashboard config (tabs, etc.)   │
│  POST /api/v1/query       → Analytics SQL (RLS enforced)    │
│  POST /api/v1/auth/refresh → Token rotation                 │
│  GET  /api/v1/whitelabel/config → Tenant branding           │
│                                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                  │
│  │PostgreSQL│  │  DuckDB  │  │  Redis   │                  │
│  │(metadata)│  │(analytics)│  │ (cache)  │                  │
│  └──────────┘  └──────────┘  └──────────┘                  │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Tech Stack

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| Framework | Next.js | 16 | App Router, SSR, API routes |
| UI Library | React | 19 | Component rendering |
| Language | TypeScript | 5 | Type safety |
| Styling | Tailwind CSS | v4 | Utility-first CSS |
| Theme | oatmeal-mauve-instrument | — | Design tokens, color palette |
| UI Primitives | @tailwindplus/elements | 1.x | Buttons, containers |
| Charts | Recharts | 3.x | Pie/donut charts |
| Auth | jose | 6.x | RS256 JWT (server-side) |
| Utilities | clsx | 2.x | Conditional class names |
| Testing | Vitest | 4.x | Unit & component tests |
| Testing | React Testing Library | 16.x | DOM-based component testing |

---

## 3. Application Architecture

### Route Structure

```
/                   → Redirect to /dashboard
/login              → Dev login page (email + role → JWT)
/dashboard          → Main dashboard (protected, fetches config)
/api/dev-login      → Server-side JWT generation route
```

### File Organization

```
src/
├── app/                    # Next.js App Router pages & layouts
│   ├── globals.css         # Tailwind v4 theme (oklch mauve tokens)
│   ├── layout.tsx          # Root: fonts (Inter + Instrument Serif), AuthProvider
│   ├── page.tsx            # Root redirect → /dashboard
│   ├── login/page.tsx      # Dev login UI
│   ├── api/dev-login/      # API route: sign JWT with private.pem
│   └── dashboard/
│       ├── layout.tsx      # Navbar wrapper
│       └── page.tsx        # Fetch config → DashboardShell
├── components/
│   ├── elements/           # Copied from oatmeal-mauve-instrument theme
│   ├── icons/              # SVG icon components
│   ├── sections/           # Navbar
│   └── dashboard/          # All dashboard components (12 files)
├── hooks/                  # React hooks (4 files)
├── lib/                    # API client + TypeScript types
└── __tests__/              # Test files (17 files, 69 tests)
```

---

## 4. Component Hierarchy

```
App (layout.tsx)
└── AuthProvider
    └── Dashboard (page.tsx)
        └── DashboardShell
            ├── Tab Navigation (from config.tabs)
            └── TabContent (routes tab.key → component)
                ├── CampaignOverview
                │   ├── Sub-tab navigation (Overall / YouTube)
                │   └── SortableTable
                ├── ReachFrequency
                │   ├── FilterBar (Sub Campaign, Plan Line Item)
                │   └── SortableTable
                ├── DeviceType
                │   ├── FilterBar
                │   ├── PieChartPanel × 4 (Spends, Impressions, Clicks, Views)
                │   └── SortableTable (Snapshot)
                ├── GeoTrends
                │   ├── FilterBar (inline)
                │   ├── Sub-tab navigation (Region / City)
                │   └── Side-by-side layout
                │       ├── PieChartPanel (Spends Share)
                │       └── SortableTable (Tabular View)
                ├── Placements
                │   └── SortableTable
                └── Creative
                    ├── FilterBar (5 inline filters)
                    └── SortableTable (Creative Performance)
```

---

## 5. Data Flow

### Config-Driven Rendering

```
1. Dashboard page mounts
2. useDashboardConfig() → GET /api/v1/dashboards
3. Response: { dashboard_type, tabs[] }
4. DashboardShell receives tabs, sorts by order, renders tab nav
5. TabContent maps tab.key → specific component
6. Each component uses useTabQuery(sql) to fetch data
7. useTabQuery → POST /api/v1/query → returns { data[], row_count, cached }
8. Component renders data in SortableTable / PieChartPanel
```

### Query Lifecycle

```
Component → useTabQuery(sql) → fetchWithAuth('/api/v1/query', { sql })
                                        │
                                 ┌──────┴──────┐
                                 │ Bearer token │
                                 │ X-Tenant-ID  │
                                 └──────┬──────┘
                                        ▼
                              Backend applies RLS
                              (injects WHERE advertiser_id = '...')
                                        │
                                        ▼
                              DuckDB executes query
                              (with threading lock for concurrency)
                                        │
                                        ▼
                              Redis caches result (15 min TTL)
                                        │
                                        ▼
                              Response: { data, row_count, cached }
```

### Filter Flow

```
1. FilterBar renders dropdowns from config.filters[]
2. Options populated from DISTINCT query via useTabQuery
3. User selects filter value → onChange(key, value)
4. Component rebuilds SQL WHERE clause
5. useTabQuery re-fires (SQL string changed → useEffect re-runs)
6. Table + charts re-render with filtered data
```

---

## 6. Authentication

### Token Management (lib/api.ts)

```typescript
// Tokens stored in module-level variables
let accessToken: string | null
let refreshToken: string | null
let tenantId: string | null   // Parsed from JWT payload

// setTokens(access, refresh) — called on login
//   - Stores tokens
//   - Decodes JWT to extract tenant_id

// fetchWithAuth(path, options) — wrapper for all API calls
//   - Adds Authorization: Bearer <token>
//   - Adds X-Tenant-ID: <uuid>
//   - On 401: tries refresh, retries original request
//   - On refresh failure: clears tokens (triggers redirect to login)
```

### Auth Context (hooks/useAuth.tsx)

```
AuthProvider wraps the app
  → Provides: { token, login(access, refresh), logout() }
  → login() calls setTokens() in api.ts
  → logout() clears tokens and redirects
```

### Dev Login Flow

```
1. User visits /login
2. Enters email, selects role
3. Frontend POSTs to /api/dev-login (Next.js API route)
4. Server route reads private.pem, signs JWT with jose
5. Returns { accessToken, refreshToken }
6. Frontend calls auth.login(), redirects to /dashboard
```

---

## 7. Dashboard Rendering

### Tab Navigation

DashboardShell receives the `tabs[]` array from the config API, sorts by `order`, and renders a horizontal tab bar. Each tab button stores `tab.key` and switches the active panel.

### TabContent Routing

```typescript
switch (tab.key) {
  case 'campaign_overview': return <CampaignOverview tab={tab} />
  case 'reach_frequency':   return <ReachFrequency tab={tab} />
  case 'device_type':       return <DeviceType tab={tab} />
  case 'geo_trends':        return <GeoTrends tab={tab} />
  case 'placements':        return <Placements tab={tab} />
  case 'creative':          return <Creative tab={tab} />
  default:                  return <p>Unknown tab: {tab.key}</p>
}
```

### Layout Modes

| `table.layout` | Rendering |
|----------------|-----------|
| `null` | Table rendered full-width below charts |
| `"side_by_side_with_chart"` | Flex row: chart (1/3 width) + table (2/3 width) |

| `filter.layout` | Rendering |
|-----------------|-----------|
| `null` | Stacked vertically |
| `"inline"` | Horizontal row with gap |

---

## 8. Hooks

### useAuth()
- Provides auth context: `{ token, login, logout }`
- Wraps `setTokens()` / `clearTokens()` from `lib/api.ts`

### useDashboardConfig()
- Fetches `GET /api/v1/dashboards` on mount
- Validates response with `isDashboardConfigResponse()` type guard
- Returns `{ config, loading, error }`

### useQuery()
- Generic hook: `execute(sql, params)` → `POST /api/v1/query`
- Returns `{ data, rowCount, cached, loading, error, execute }`
- Manual trigger (call `execute()` explicitly)

### useTabQuery(sql, params?)
- Auto-executing version of useQuery
- Re-runs when `sql` string changes (via useEffect dependency)
- Returns `{ data, loading, error, refetch }`
- Used by all tab components for both data and filter options queries

---

## 9. Design System

### Oatmeal-Mauve-Instrument Theme

The app uses the Tailwind Plus "oatmeal-mauve-instrument" theme with:

- **Colors**: `mauve-50` through `mauve-950` (oklch color space)
- **Fonts**: Instrument Serif (headings) + Inter (body)
- **Primary text**: `text-mauve-950`
- **Body text**: `text-mauve-700`
- **Card backgrounds**: `bg-mauve-950/2.5`
- **Page background**: `bg-mauve-100`

### Key UI Patterns

- **Tab pills**: `bg-mauve-950 text-white` (active) / `bg-mauve-100 text-mauve-600` (inactive)
- **Table headers**: `bg-mauve-50 text-mauve-700`
- **Table rows**: `border-mauve-100 hover:bg-mauve-50/50`
- **Error banners**: `bg-red-50 text-red-600`
- **Chart colors**: Purple gradient (`#7c3aed` → `#f5f3ff`)

---

## 10. Testing Strategy

### Approach: Red/Green TDD

Every component was built test-first:
1. **RED** — Write a failing test
2. **GREEN** — Implement the minimum code to pass
3. **REFACTOR** — Clean up while keeping tests green

### Test Setup

- **Vitest** with jsdom environment
- **React Testing Library** for DOM assertions
- **Global mocks**: `useTabQuery` returns `{ data: [], loading: false, error: null }` in all component tests
- **Recharts mock**: All chart components stubbed to avoid canvas rendering

### Test Coverage (69 tests, 17 files)

| Category | Files | Tests | What's Tested |
|----------|-------|-------|--------------|
| Types & API | 3 | 20 | Type guards, fetchWithAuth, token management |
| Hooks | 2 | 8 | useQuery, useDashboardConfig |
| Core Components | 4 | 17 | SortableTable, FilterBar, PieChartPanel, DashboardShell |
| Tab Components | 6 | 18 | All 6 tab components (rendering, filters, sub-tabs) |
| Integration | 2 | 6 | TabContent routing, comprehensive vs limited |

### Running Tests

```bash
npm test              # Watch mode
npm run test:run      # Single run (CI)
npx vitest run --reporter=verbose   # Verbose output
```

---

## 11. Tab Component Reference

### CampaignOverview

- **Data source**: `campaign_metrics` (Overall) / `youtube_metrics` (YouTube)
- **Query**: `SELECT * FROM {tableName}`
- **UI**: Sub-tab pills + SortableTable
- **Columns**: campaign, sub_campaign, currency, spends, impressions, clicks, ctr, views, vtr

### ReachFrequency

- **Data source**: `reach_frequency`
- **Query**: `SELECT sub_campaign, plan_line_item, frequency, reach, impressions, currency, spends FROM reach_frequency {WHERE}`
- **Filters**: Sub Campaign, Plan Line Item (stacked)
- **UI**: FilterBar + SortableTable

### DeviceType

- **Data source**: `device_metrics`
- **Query**: `SELECT device_type, currency, SUM(spends)... FROM device_metrics {WHERE} GROUP BY device_type, currency`
- **Filters**: Sub Campaign, Plan Line Item (stacked)
- **Pie charts**: 4 charts keyed by `device_type_spends`, `device_type_impressions`, `device_type_clicks`, `device_type_views`
- **UI**: FilterBar + 4 PieChartPanels (grid) + SortableTable

### GeoTrends

- **Data source**: `geo_region_metrics` (Region) / `geo_city_metrics` (City)
- **Query**: `SELECT {groupCol}, currency, SUM(spends)... FROM {tableName} {WHERE} GROUP BY {groupCol}, currency`
- **Filters**: Sub Campaign, Plan Line Item (inline)
- **Sub-tabs**: Region, City
- **UI**: FilterBar + Sub-tabs + Side-by-side(PieChartPanel + SortableTable)

### Placements

- **Data source**: `placement_metrics`
- **Query**: `SELECT placement, currency, spends, impressions, clicks, ctr, views, vtr, cpm FROM placement_metrics`
- **UI**: SortableTable (from config or fallback columns)

### Creative

- **Data source**: `creative_metrics`
- **Query**: `SELECT creative, creative_name, format, currency, spends, impressions, cpm, clicks, ctr FROM creative_metrics {WHERE}`
- **Filters**: Sub Campaign, Plan Line Item, Format, Concept, Size (all inline)
- **UI**: FilterBar (5 inline) + SortableTable

---

*Document version: 1.0 — Generated from DeepVu Dashboard source code*
