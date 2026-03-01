import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { DashboardShell } from '@/components/dashboard/DashboardShell'
import type { DashboardTab } from '@/lib/types'

vi.mock('@/hooks/useTabQuery', () => ({
  useTabQuery: () => ({ data: [], loading: false, error: null, refetch: () => {} }),
}))

vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  PieChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Pie: () => <div />,
  Cell: () => <div />,
  Tooltip: () => <div />,
  Legend: () => <div />,
}))

const comprehensiveTabs: DashboardTab[] = [
  { key: 'campaign_overview', label: 'Campaign Overview', order: 1, sub_tabs: [{ key: 'overall', label: 'Overall', charts: [], tables: [] }], filters: [], charts: [], tables: [] },
  { key: 'reach_frequency', label: 'Reach & Frequency', order: 2, sub_tabs: [], filters: [], charts: [], tables: [] },
  { key: 'device_type', label: 'Device Type', order: 3, sub_tabs: [], filters: [], charts: [], tables: [] },
  { key: 'geo_trends', label: 'Geo Trends', order: 4, sub_tabs: [], filters: [], charts: [], tables: [] },
  { key: 'placements', label: 'Placements', order: 5, sub_tabs: [], filters: [], charts: [], tables: [] },
  { key: 'creative', label: 'Creative', order: 6, sub_tabs: [], filters: [], charts: [], tables: [] },
]

const limitedTabs: DashboardTab[] = [
  { key: 'campaign_overview', label: 'Campaign Overview', order: 1, sub_tabs: [{ key: 'overall', label: 'Overall', charts: [], tables: [] }], filters: [], charts: [], tables: [] },
  { key: 'geo_trends', label: 'Geo Trends', order: 2, sub_tabs: [], filters: [], charts: [], tables: [] },
  { key: 'placements', label: 'Placements', order: 3, sub_tabs: [], filters: [], charts: [], tables: [] },
]

describe('Comprehensive vs Limited Dashboard', () => {
  it('comprehensive shows 6 tabs', () => {
    const { container } = render(<DashboardShell tabs={comprehensiveTabs} />)
    const topTablist = container.querySelector('[role="tablist"]')!
    const topTabs = topTablist.querySelectorAll(':scope > [role="tab"]')
    expect(topTabs).toHaveLength(6)
    expect(screen.getByText('Campaign Overview')).toBeInTheDocument()
    expect(screen.getByText('Reach & Frequency')).toBeInTheDocument()
    expect(screen.getByText('Device Type')).toBeInTheDocument()
    expect(screen.getByText('Geo Trends')).toBeInTheDocument()
    expect(screen.getByText('Creative')).toBeInTheDocument()
    expect(screen.getByText('Placements')).toBeInTheDocument()
  })

  it('limited shows 3 tabs', () => {
    const { container } = render(<DashboardShell tabs={limitedTabs} />)
    const topTablist = container.querySelector('[role="tablist"]')!
    const topTabs = topTablist.querySelectorAll(':scope > [role="tab"]')
    expect(topTabs).toHaveLength(3)
    expect(screen.getByText('Campaign Overview')).toBeInTheDocument()
    expect(screen.getByText('Geo Trends')).toBeInTheDocument()
    expect(screen.getByText('Placements')).toBeInTheDocument()
  })

  it('limited does not show Reach & Frequency, Device Type, Creative', () => {
    render(<DashboardShell tabs={limitedTabs} />)
    expect(screen.queryByText('Reach & Frequency')).not.toBeInTheDocument()
    expect(screen.queryByText('Device Type')).not.toBeInTheDocument()
    expect(screen.queryByText('Creative')).not.toBeInTheDocument()
  })
})
