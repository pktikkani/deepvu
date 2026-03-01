import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { GeoTrends } from '@/components/dashboard/GeoTrends'
import type { DashboardTab } from '@/lib/types'

vi.mock('@/hooks/useTabQuery', () => ({
  useTabQuery: () => ({ data: [], loading: false, error: null, refetch: () => {} }),
}))

vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div data-testid="responsive-container">{children}</div>,
  PieChart: ({ children }: { children: React.ReactNode }) => <div data-testid="pie-chart">{children}</div>,
  Pie: () => <div data-testid="pie" />,
  Cell: () => <div data-testid="cell" />,
  Tooltip: () => <div data-testid="tooltip" />,
  Legend: () => <div data-testid="legend" />,
}))

const tab: DashboardTab = {
  key: 'geo_trends',
  label: 'Geo Trends',
  order: 4,
  sub_tabs: [
    {
      key: 'region',
      label: 'Region',
      charts: [{ key: 'spends_share', label: 'Spends Share', type: 'pie' }],
      tables: [
        {
          key: 'tabular_view',
          label: 'Tabular View',
          layout: 'side_by_side_with_chart',
          columns: [
            { key: 'region', label: 'Region', sortable: true },
            { key: 'spends', label: 'Spends', sortable: true },
          ],
        },
      ],
    },
    {
      key: 'city',
      label: 'City',
      charts: [{ key: 'spends_share', label: 'Spends Share', type: 'pie' }],
      tables: [
        {
          key: 'tabular_view',
          label: 'Tabular View',
          layout: 'side_by_side_with_chart',
          columns: [
            { key: 'city', label: 'City', sortable: true },
            { key: 'spends', label: 'Spends', sortable: true },
          ],
        },
      ],
    },
  ],
  filters: [
    { key: 'sub_campaign', label: 'Sub Campaign', type: 'dropdown', layout: 'inline' },
    { key: 'plan_line_item', label: 'Plan Line Item', type: 'dropdown', layout: 'inline' },
  ],
  charts: [],
  tables: [],
}

describe('GeoTrends', () => {
  it('renders Region and City sub-tabs', () => {
    render(<GeoTrends tab={tab} />)
    expect(screen.getByRole('tab', { name: 'Region' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'City' })).toBeInTheDocument()
  })

  it('renders inline filters', () => {
    render(<GeoTrends tab={tab} />)
    expect(screen.getByLabelText('Sub Campaign')).toBeInTheDocument()
    expect(screen.getByLabelText('Plan Line Item')).toBeInTheDocument()
  })

  it('renders pie chart and table side by side', () => {
    render(<GeoTrends tab={tab} />)
    expect(screen.getByText('Spends Share')).toBeInTheDocument()
    expect(screen.getByTestId('pie-chart')).toBeInTheDocument()
  })

  it('switches between Region and City sub-tabs', () => {
    render(<GeoTrends tab={tab} />)
    fireEvent.click(screen.getByRole('tab', { name: 'City' }))
    expect(screen.getByRole('tab', { name: 'City' })).toHaveAttribute('aria-selected', 'true')
  })
})
