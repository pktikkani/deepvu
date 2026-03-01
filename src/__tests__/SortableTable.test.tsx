import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { SortableTable } from '@/components/dashboard/SortableTable'
import type { TableColumn } from '@/lib/types'

const columns: TableColumn[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'spends', label: 'Spends', sortable: true },
  { key: 'impressions', label: 'Impressions', sortable: true },
]

const data = [
  { name: 'Campaign A', spends: 100, impressions: 5000 },
  { name: 'Campaign C', spends: 300, impressions: 3000 },
  { name: 'Campaign B', spends: 200, impressions: 1000 },
]

describe('SortableTable', () => {
  it('renders column headers', () => {
    render(<SortableTable columns={columns} data={data} />)
    expect(screen.getByText('Name')).toBeInTheDocument()
    expect(screen.getByText('Spends')).toBeInTheDocument()
    expect(screen.getByText('Impressions')).toBeInTheDocument()
  })

  it('renders all data rows', () => {
    render(<SortableTable columns={columns} data={data} />)
    expect(screen.getByText('Campaign A')).toBeInTheDocument()
    expect(screen.getByText('Campaign B')).toBeInTheDocument()
    expect(screen.getByText('Campaign C')).toBeInTheDocument()
  })

  it('sorts ascending on first header click', () => {
    render(<SortableTable columns={columns} data={data} />)
    fireEvent.click(screen.getByText('Spends'))
    const rows = screen.getAllByRole('row').slice(1) // skip header
    const values = rows.map((r) => r.querySelectorAll('td')[1].textContent)
    expect(values).toEqual(['100', '200', '300'])
  })

  it('sorts descending on second header click', () => {
    render(<SortableTable columns={columns} data={data} />)
    fireEvent.click(screen.getByText('Spends'))
    fireEvent.click(screen.getByText('Spends'))
    const rows = screen.getAllByRole('row').slice(1)
    const values = rows.map((r) => r.querySelectorAll('td')[1].textContent)
    expect(values).toEqual(['300', '200', '100'])
  })

  it('sorts string columns alphabetically', () => {
    render(<SortableTable columns={columns} data={data} />)
    fireEvent.click(screen.getByText('Name'))
    const rows = screen.getAllByRole('row').slice(1)
    const values = rows.map((r) => r.querySelectorAll('td')[0].textContent)
    expect(values).toEqual(['Campaign A', 'Campaign B', 'Campaign C'])
  })

  it('renders empty state with no data', () => {
    render(<SortableTable columns={columns} data={[]} />)
    expect(screen.getByText('No data available')).toBeInTheDocument()
  })
})
