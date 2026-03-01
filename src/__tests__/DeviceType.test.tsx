import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { DeviceType } from '@/components/dashboard/DeviceType'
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
  key: 'device_type',
  label: 'Device Type',
  order: 3,
  sub_tabs: [],
  filters: [
    { key: 'sub_campaign', label: 'Sub Campaign', type: 'dropdown', layout: null },
    { key: 'plan_line_item', label: 'Plan Line Item', type: 'dropdown', layout: null },
  ],
  charts: [
    { key: 'device_type_spends', label: 'Device Type by Spends', type: 'pie' },
    { key: 'device_type_impressions', label: 'Device Type by Impressions', type: 'pie' },
    { key: 'device_type_clicks', label: 'Device Type by Clicks', type: 'pie' },
    { key: 'device_type_views', label: 'Device Type by Views', type: 'pie' },
  ],
  tables: [
    {
      key: 'snapshot',
      label: 'Snapshot',
      layout: null,
      columns: [
        { key: 'device_type', label: 'Device Type', sortable: true },
        { key: 'spends', label: 'Spends', sortable: true },
      ],
    },
  ],
}

describe('DeviceType', () => {
  it('renders filter dropdowns', () => {
    render(<DeviceType tab={tab} />)
    expect(screen.getByLabelText('Sub Campaign')).toBeInTheDocument()
    expect(screen.getByLabelText('Plan Line Item')).toBeInTheDocument()
  })

  it('renders 4 pie chart labels', () => {
    render(<DeviceType tab={tab} />)
    expect(screen.getByText('Device Type by Spends')).toBeInTheDocument()
    expect(screen.getByText('Device Type by Impressions')).toBeInTheDocument()
    expect(screen.getByText('Device Type by Clicks')).toBeInTheDocument()
    expect(screen.getByText('Device Type by Views')).toBeInTheDocument()
  })

  it('renders snapshot table', () => {
    render(<DeviceType tab={tab} />)
    expect(screen.getByText('Snapshot')).toBeInTheDocument()
    expect(screen.getByText('Device Type')).toBeInTheDocument()
  })
})
