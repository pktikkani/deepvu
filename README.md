# DeepVu Dashboard

Multi-Tenant Ad Analytics Dashboard — a config-driven React frontend that renders white-labeled analytics dashboards powered by the [DeepVu API](https://github.com/pktikkani/deepvu-api) backend.

## Features

- **Config-driven rendering** — tabs, filters, charts, and tables are all driven by the `/api/v1/dashboards` API response
- **Two dashboard types**: Comprehensive (6 tabs) and Limited (3 tabs), determined by tenant config
- **Sortable tables** — click any column header to sort ascending/descending
- **Donut pie charts** — top-N slices with "Other" grouping, powered by Recharts
- **Inline & stacked filter dropdowns** — populated dynamically from analytics data
- **Side-by-side layouts** — pie chart + table rendered in a flex row (Geo Trends)
- **RS256 JWT authentication** with automatic token refresh on 401
- **Oatmeal-mauve design system** — Tailwind Plus theme with mauve color palette, Instrument Serif + Inter fonts

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| UI | React 19 |
| Language | TypeScript 5 |
| Styling | Tailwind CSS v4 (oatmeal-mauve-instrument theme) |
| Components | @tailwindplus/elements (tabs, buttons, containers) |
| Charts | Recharts |
| Auth | jose (RS256 JWT) |
| Testing | Vitest + React Testing Library (69 tests) |

## Quick Start

### Prerequisites

- Node.js 20+
- [DeepVu API](https://github.com/pktikkani/deepvu-api) backend running on `http://127.0.0.1:8000`

### Setup

```bash
# Clone and install
git clone https://github.com/pktikkani/deepvu.git
cd deepvu
npm install

# Start development server
npm run dev
```

The app will be available at http://localhost:3000.

### Dev Login

Navigate to `/login` for a one-click dev login (generates JWT server-side using the backend's private key). Requires the backend's `keys/private.pem` to exist at `~/Documents/PycharmProjects/deepvu-api/keys/private.pem`.

### Run Tests

```bash
# Run all tests
npm test

# Run tests once (CI mode)
npm run test:run
```

### Build

```bash
npm run build
npm start
```

## Dashboard Types

### Comprehensive (6 tabs)

| # | Tab | Features |
|---|-----|----------|
| 1 | Campaign Overview | Sub-tabs: Overall, YouTube |
| 2 | Reach & Frequency | Filters: Sub Campaign, Plan Line Item |
| 3 | Device Type | 4 pie charts + Snapshot table (8 sortable columns) |
| 4 | Geo Trends | Sub-tabs: Region, City (pie chart + table side-by-side) |
| 5 | Placements | Placements table (9 sortable columns) |
| 6 | Creative | 5 inline filters + Creative Performance table (9 sortable columns) |

### Limited (3 tabs)

- Campaign Overview, Geo Trends, Placements

## Project Structure

```
src/
├── app/
│   ├── globals.css              # Oatmeal-mauve theme tokens (Tailwind v4)
│   ├── layout.tsx               # Root layout with fonts + AuthProvider
│   ├── page.tsx                 # Redirect to /dashboard
│   ├── login/page.tsx           # Dev login page
│   ├── api/dev-login/route.ts   # Server-side JWT generation
│   └── dashboard/
│       ├── layout.tsx           # Dashboard layout with navbar
│       └── page.tsx             # Main dashboard page (fetches config)
├── components/
│   ├── elements/                # Tailwind Plus UI primitives (button, container)
│   ├── icons/                   # SVG icon components
│   ├── sections/                # Navbar section
│   └── dashboard/               # Dashboard-specific components
│       ├── DashboardShell.tsx   # Tab navigation + content area
│       ├── TabContent.tsx       # Routes tab key → component
│       ├── FilterBar.tsx        # Dropdown filters row
│       ├── SortableTable.tsx    # Generic sortable table
│       ├── PieChartPanel.tsx    # Recharts donut chart wrapper
│       ├── CampaignOverview.tsx # Campaign Overview tab
│       ├── ReachFrequency.tsx   # Reach & Frequency tab
│       ├── DeviceType.tsx       # Device Type tab
│       ├── GeoTrends.tsx        # Geo Trends tab
│       ├── Creative.tsx         # Creative tab
│       └── Placements.tsx       # Placements tab
├── hooks/
│   ├── useAuth.tsx              # Auth context + token management
│   ├── useDashboardConfig.ts    # Fetch dashboard config from API
│   ├── useQuery.ts              # Generic analytics query hook
│   └── useTabQuery.ts           # Auto-executing query hook for tabs
├── lib/
│   ├── api.ts                   # fetchWithAuth with Bearer token + X-Tenant-ID
│   └── types.ts                 # TypeScript types matching backend schemas
└── __tests__/                   # 17 test files, 69 tests
```

## API Integration

The frontend connects to the DeepVu API backend:

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/v1/dashboards` | GET | Fetch dashboard config (tabs, filters, charts, tables) |
| `/api/v1/query` | POST | Execute analytics SQL query (RLS enforced server-side) |
| `/api/v1/auth/refresh` | POST | Refresh JWT access token |
| `/api/v1/whitelabel/config` | GET | Get tenant branding |

All requests include `Authorization: Bearer <token>` and `X-Tenant-ID` headers. RLS (Row Level Security) is enforced server-side — the frontend sends raw SQL and the backend injects `WHERE advertiser_id = '<value>'` automatically.

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `NEXT_PUBLIC_API_URL` | `http://127.0.0.1:8000` | Backend API base URL |
| `JWT_PRIVATE_KEY_PATH` | `~/Documents/PycharmProjects/deepvu-api/keys/private.pem` | RSA private key for dev login |
| `DEV_TENANT_ID` | `10000000-0000-0000-0000-000000000001` | Dev tenant UUID |
| `DEV_USER_ID` | `20000000-0000-0000-0000-000000000001` | Dev user UUID |

## License

Private — All rights reserved.
