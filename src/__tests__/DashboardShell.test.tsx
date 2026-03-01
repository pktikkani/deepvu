import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { DashboardShell } from '@/components/dashboard/DashboardShell'
import type { DashboardTab } from '@/lib/types'

const tabs: DashboardTab[] = [
  { key: 'campaign_overview', label: 'Campaign Overview', order: 1, sub_tabs: [], filters: [], charts: [], tables: [] },
  { key: 'reach_frequency', label: 'Reach & Frequency', order: 2, sub_tabs: [], filters: [], charts: [], tables: [] },
  { key: 'device_type', label: 'Device Type', order: 3, sub_tabs: [], filters: [], charts: [], tables: [] },
]

describe('DashboardShell', () => {
  it('renders all tab labels', () => {
    render(<DashboardShell tabs={tabs} />)
    expect(screen.getByText('Campaign Overview')).toBeInTheDocument()
    expect(screen.getByText('Reach & Frequency')).toBeInTheDocument()
    expect(screen.getByText('Device Type')).toBeInTheDocument()
  })

  it('first tab is active by default', () => {
    render(<DashboardShell tabs={tabs} />)
    const firstTab = screen.getByRole('tab', { name: 'Campaign Overview' })
    expect(firstTab).toHaveAttribute('aria-selected', 'true')
  })

  it('switches active tab on click', () => {
    render(<DashboardShell tabs={tabs} />)
    fireEvent.click(screen.getByRole('tab', { name: 'Device Type' }))
    expect(screen.getByRole('tab', { name: 'Device Type' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Campaign Overview' })).toHaveAttribute('aria-selected', 'false')
  })

  it('renders tabs in order', () => {
    render(<DashboardShell tabs={tabs} />)
    const tabElements = screen.getAllByRole('tab')
    expect(tabElements[0]).toHaveTextContent('Campaign Overview')
    expect(tabElements[1]).toHaveTextContent('Reach & Frequency')
    expect(tabElements[2]).toHaveTextContent('Device Type')
  })
})
