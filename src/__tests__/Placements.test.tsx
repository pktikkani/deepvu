import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Placements } from '@/components/dashboard/Placements'
import type { DashboardTab } from '@/lib/types'

vi.mock('@/hooks/useTabQuery', () => ({
  useTabQuery: () => ({ data: [], loading: false, error: null, refetch: () => {} }),
}))

const tab: DashboardTab = {
  key: 'placements',
  label: 'Placements',
  order: 5,
  sub_tabs: [],
  filters: [],
  charts: [],
  tables: [],
}

describe('Placements', () => {
  it('renders without crashing', () => {
    const { container } = render(<Placements tab={tab} />)
    expect(container).toBeTruthy()
  })

  it('renders tables when provided', () => {
    const tabWithTable: DashboardTab = {
      ...tab,
      tables: [
        {
          key: 'placement_data',
          label: 'Placement Data',
          layout: null,
          columns: [
            { key: 'placement', label: 'Placement', sortable: true },
            { key: 'impressions', label: 'Impressions', sortable: true },
          ],
        },
      ],
    }
    render(<Placements tab={tabWithTable} />)
    expect(screen.getByText('Placement Data')).toBeInTheDocument()
    expect(screen.getByText('Placement')).toBeInTheDocument()
  })
})
