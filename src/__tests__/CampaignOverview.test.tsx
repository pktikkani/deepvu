import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { CampaignOverview } from '@/components/dashboard/CampaignOverview'
import type { DashboardTab } from '@/lib/types'

vi.mock('@/hooks/useTabQuery', () => ({
  useTabQuery: () => ({ data: [], loading: false, error: null, refetch: () => {} }),
}))

const tab: DashboardTab = {
  key: 'campaign_overview',
  label: 'Campaign Overview',
  order: 1,
  sub_tabs: [
    { key: 'overall', label: 'Overall', charts: [], tables: [] },
    { key: 'youtube', label: 'YouTube', charts: [], tables: [] },
  ],
  filters: [],
  charts: [],
  tables: [],
}

describe('CampaignOverview', () => {
  it('renders Overall and YouTube sub-tabs', () => {
    render(<CampaignOverview tab={tab} />)
    expect(screen.getByRole('tab', { name: 'Overall' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'YouTube' })).toBeInTheDocument()
  })

  it('Overall sub-tab is active by default', () => {
    render(<CampaignOverview tab={tab} />)
    expect(screen.getByRole('tab', { name: 'Overall' })).toHaveAttribute('aria-selected', 'true')
  })

  it('switches sub-tab on click', () => {
    render(<CampaignOverview tab={tab} />)
    fireEvent.click(screen.getByRole('tab', { name: 'YouTube' }))
    expect(screen.getByRole('tab', { name: 'YouTube' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Overall' })).toHaveAttribute('aria-selected', 'false')
  })

  it('renders tabpanel for active sub-tab', () => {
    render(<CampaignOverview tab={tab} />)
    expect(screen.getByRole('tabpanel')).toBeInTheDocument()
  })
})
