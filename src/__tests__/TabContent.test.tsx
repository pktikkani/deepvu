import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { TabContent } from '@/components/dashboard/TabContent'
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

const makeTab = (key: string, label: string): DashboardTab => ({
  key,
  label,
  order: 1,
  sub_tabs: [],
  filters: [],
  charts: [],
  tables: [],
})

describe('TabContent', () => {
  it('renders CampaignOverview for campaign_overview key', () => {
    const tab = {
      ...makeTab('campaign_overview', 'Campaign Overview'),
      sub_tabs: [
        { key: 'overall', label: 'Overall', charts: [], tables: [] },
      ],
    }
    render(<TabContent tab={tab} />)
    expect(screen.getByRole('tab', { name: 'Overall' })).toBeInTheDocument()
  })

  it('renders ReachFrequency for reach_frequency key', () => {
    const tab = {
      ...makeTab('reach_frequency', 'Reach & Frequency'),
      filters: [{ key: 'sub_campaign', label: 'Sub Campaign', type: 'dropdown', layout: null }],
    }
    render(<TabContent tab={tab} />)
    expect(screen.getByLabelText('Sub Campaign')).toBeInTheDocument()
  })

  it('renders unknown tab message for unrecognized key', () => {
    render(<TabContent tab={makeTab('unknown_tab', 'Unknown')} />)
    expect(screen.getByText('Unknown tab: unknown_tab')).toBeInTheDocument()
  })

  it('maps device_type to DeviceType component', () => {
    const tab = {
      ...makeTab('device_type', 'Device Type'),
      charts: [{ key: 'dt_spends', label: 'DT Spends', type: 'pie' }],
    }
    render(<TabContent tab={tab} />)
    expect(screen.getByText('DT Spends')).toBeInTheDocument()
  })

  it('maps geo_trends to GeoTrends component', () => {
    const tab = {
      ...makeTab('geo_trends', 'Geo Trends'),
      sub_tabs: [{ key: 'region', label: 'Region', charts: [], tables: [] }],
    }
    render(<TabContent tab={tab} />)
    expect(screen.getByRole('tab', { name: 'Region' })).toBeInTheDocument()
  })

  it('maps creative to Creative component', () => {
    const tab = {
      ...makeTab('creative', 'Creative'),
      filters: [{ key: 'format', label: 'Format', type: 'dropdown', layout: 'inline' }],
    }
    render(<TabContent tab={tab} />)
    expect(screen.getByLabelText('Format')).toBeInTheDocument()
  })
})
