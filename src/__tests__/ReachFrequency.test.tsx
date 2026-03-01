import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ReachFrequency } from '@/components/dashboard/ReachFrequency'
import type { DashboardTab } from '@/lib/types'

vi.mock('@/hooks/useTabQuery', () => ({
  useTabQuery: () => ({ data: [], loading: false, error: null, refetch: () => {} }),
}))

const tab: DashboardTab = {
  key: 'reach_frequency',
  label: 'Reach & Frequency',
  order: 2,
  sub_tabs: [],
  filters: [
    { key: 'sub_campaign', label: 'Sub Campaign', type: 'dropdown', layout: null },
    { key: 'plan_line_item', label: 'Plan Line Item', type: 'dropdown', layout: null },
  ],
  charts: [],
  tables: [],
}

describe('ReachFrequency', () => {
  it('renders Sub Campaign filter', () => {
    render(<ReachFrequency tab={tab} />)
    expect(screen.getByLabelText('Sub Campaign')).toBeInTheDocument()
  })

  it('renders Plan Line Item filter', () => {
    render(<ReachFrequency tab={tab} />)
    expect(screen.getByLabelText('Plan Line Item')).toBeInTheDocument()
  })

  it('renders filter dropdowns as comboboxes', () => {
    render(<ReachFrequency tab={tab} />)
    expect(screen.getAllByRole('combobox')).toHaveLength(2)
  })
})
