import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { FilterBar } from '@/components/dashboard/FilterBar'
import type { FilterConfig } from '@/lib/types'

const filters: FilterConfig[] = [
  { key: 'sub_campaign', label: 'Sub Campaign', type: 'dropdown', layout: 'inline' },
  { key: 'plan_line_item', label: 'Plan Line Item', type: 'dropdown', layout: 'inline' },
]

describe('FilterBar', () => {
  it('renders filter dropdowns with labels', () => {
    render(<FilterBar filters={filters} values={{}} onChange={() => {}} />)
    expect(screen.getByLabelText('Sub Campaign')).toBeInTheDocument()
    expect(screen.getByLabelText('Plan Line Item')).toBeInTheDocument()
  })

  it('renders inline layout as horizontal row', () => {
    const { container } = render(<FilterBar filters={filters} values={{}} onChange={() => {}} />)
    const bar = container.firstElementChild
    expect(bar).toHaveClass('flex-row')
  })

  it('calls onChange when filter value changes', () => {
    const onChange = vi.fn()
    render(
      <FilterBar
        filters={filters}
        values={{}}
        onChange={onChange}
        options={{ sub_campaign: ['SC1', 'SC2'] }}
      />,
    )
    fireEvent.change(screen.getByLabelText('Sub Campaign'), { target: { value: 'SC1' } })
    expect(onChange).toHaveBeenCalledWith('sub_campaign', 'SC1')
  })

  it('renders select elements for dropdown type', () => {
    render(<FilterBar filters={filters} values={{}} onChange={() => {}} />)
    const selects = screen.getAllByRole('combobox')
    expect(selects).toHaveLength(2)
  })
})
