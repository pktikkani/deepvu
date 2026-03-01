import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Creative } from '@/components/dashboard/Creative'
import type { DashboardTab } from '@/lib/types'

vi.mock('@/hooks/useTabQuery', () => ({
  useTabQuery: () => ({ data: [], loading: false, error: null, refetch: () => {} }),
}))

const tab: DashboardTab = {
  key: 'creative',
  label: 'Creative',
  order: 6,
  sub_tabs: [],
  filters: [
    { key: 'sub_campaign', label: 'Sub Campaign', type: 'dropdown', layout: 'inline' },
    { key: 'plan_line_item', label: 'Plan Line Item', type: 'dropdown', layout: 'inline' },
    { key: 'format', label: 'Format', type: 'dropdown', layout: 'inline' },
    { key: 'concept', label: 'Concept', type: 'dropdown', layout: 'inline' },
    { key: 'size', label: 'Size', type: 'dropdown', layout: 'inline' },
  ],
  charts: [],
  tables: [
    {
      key: 'creative_performance',
      label: 'Creative Performance',
      layout: null,
      columns: [
        { key: 'creative', label: 'Creative', sortable: true },
        { key: 'creative_name', label: 'Creative Name', sortable: true },
        { key: 'format', label: 'Format', sortable: true },
        { key: 'spends', label: 'Spends', sortable: true },
      ],
    },
  ],
}

describe('Creative', () => {
  it('renders all 5 filter dropdowns', () => {
    render(<Creative tab={tab} />)
    expect(screen.getByLabelText('Sub Campaign')).toBeInTheDocument()
    expect(screen.getByLabelText('Plan Line Item')).toBeInTheDocument()
    expect(screen.getByLabelText('Format')).toBeInTheDocument()
    expect(screen.getByLabelText('Concept')).toBeInTheDocument()
    expect(screen.getByLabelText('Size')).toBeInTheDocument()
  })

  it('renders creative performance table', () => {
    render(<Creative tab={tab} />)
    expect(screen.getByText('Creative Performance')).toBeInTheDocument()
    expect(screen.getByText('Creative Name')).toBeInTheDocument()
  })
})
