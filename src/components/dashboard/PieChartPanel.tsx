'use client'

import { useMemo } from 'react'
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts'

const COLORS = [
  '#7c3aed', '#8b5cf6', '#a78bfa', '#c4b5fd', '#ddd6fe',
  '#6d28d9', '#5b21b6', '#4c1d95', '#ede9fe', '#f5f3ff',
]

const MAX_SLICES = 6

interface PieChartPanelProps {
  label: string
  data: { name: string; value: number }[]
  className?: string
}

export function PieChartPanel({ label, data, className }: PieChartPanelProps) {
  // Group small slices into "Other" to avoid crowding
  const chartData = useMemo(() => {
    if (data.length <= MAX_SLICES) return data
    const sorted = [...data].sort((a, b) => b.value - a.value)
    const top = sorted.slice(0, MAX_SLICES - 1)
    const otherValue = sorted.slice(MAX_SLICES - 1).reduce((sum, d) => sum + d.value, 0)
    return [...top, { name: 'Other', value: otherValue }]
  }, [data])

  return (
    <div className={className}>
      <h3 className="mb-3 text-sm font-medium text-mauve-700">{label}</h3>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="45%"
              innerRadius={40}
              outerRadius={75}
              dataKey="value"
              nameKey="name"
              paddingAngle={2}
            >
              {chartData.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number) => value.toLocaleString()}
            />
            <Legend
              layout="horizontal"
              verticalAlign="bottom"
              align="center"
              wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
