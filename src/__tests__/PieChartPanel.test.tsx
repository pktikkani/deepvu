import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { PieChartPanel } from '@/components/dashboard/PieChartPanel'

// Mock Recharts since it uses SVG extensively
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div data-testid="responsive-container">{children}</div>,
  PieChart: ({ children }: { children: React.ReactNode }) => <div data-testid="pie-chart">{children}</div>,
  Pie: () => <div data-testid="pie" />,
  Cell: () => <div data-testid="cell" />,
  Tooltip: () => <div data-testid="tooltip" />,
  Legend: () => <div data-testid="legend" />,
}))

const chartData = [
  { name: 'Desktop', value: 400 },
  { name: 'Mobile', value: 300 },
  { name: 'Tablet', value: 100 },
]

describe('PieChartPanel', () => {
  it('renders chart with label', () => {
    render(<PieChartPanel label="Device Type by Spends" data={chartData} />)
    expect(screen.getByText('Device Type by Spends')).toBeInTheDocument()
  })

  it('renders Recharts PieChart', () => {
    render(<PieChartPanel label="Test Chart" data={chartData} />)
    expect(screen.getByTestId('pie-chart')).toBeInTheDocument()
  })

  it('renders inside ResponsiveContainer', () => {
    render(<PieChartPanel label="Test" data={chartData} />)
    expect(screen.getByTestId('responsive-container')).toBeInTheDocument()
  })
})
