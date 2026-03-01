'use client'

import { useState, useMemo } from 'react'
import type { DashboardTab } from '@/lib/types'
import { useTabQuery } from '@/hooks/useTabQuery'
import { FilterBar } from './FilterBar'
import { PieChartPanel } from './PieChartPanel'
import { SortableTable } from './SortableTable'

interface DeviceTypeProps {
  tab: DashboardTab
}

export function DeviceType({ tab }: DeviceTypeProps) {
  const [filterValues, setFilterValues] = useState<Record<string, string>>({})

  const handleFilterChange = (key: string, value: string) => {
    setFilterValues((prev) => ({ ...prev, [key]: value }))
  }

  // Build WHERE clauses from active filters
  const whereClause = Object.entries(filterValues)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k} = '${v}'`)
    .join(' AND ')
  const where = whereClause ? `WHERE ${whereClause}` : ''

  const { data: tableData, loading, error } = useTabQuery(
    `SELECT device_type, currency, SUM(spends) as spends, SUM(impressions) as impressions, SUM(clicks) as clicks, ROUND(AVG(ctr), 2) as ctr, SUM(views) as views, ROUND(AVG(vtr), 2) as vtr FROM device_metrics ${where} GROUP BY device_type, currency`,
  )

  const { data: filterOpts } = useTabQuery(
    'SELECT DISTINCT sub_campaign, plan_line_item FROM device_metrics',
  )

  const options = useMemo(() => ({
    sub_campaign: [...new Set(filterOpts.map((r) => String(r.sub_campaign)))],
    plan_line_item: [...new Set(filterOpts.map((r) => String(r.plan_line_item)))],
  }), [filterOpts])

  // Build pie chart data from table results
  const pieDataMap: Record<string, { name: string; value: number }[]> = {
    device_type_spends: tableData.map((r) => ({ name: String(r.device_type), value: Number(r.spends) || 0 })),
    device_type_impressions: tableData.map((r) => ({ name: String(r.device_type), value: Number(r.impressions) || 0 })),
    device_type_clicks: tableData.map((r) => ({ name: String(r.device_type), value: Number(r.clicks) || 0 })),
    device_type_views: tableData.map((r) => ({ name: String(r.device_type), value: Number(r.views) || 0 })),
  }

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>
      )}
      {tab.filters.length > 0 && (
        <FilterBar filters={tab.filters} values={filterValues} onChange={handleFilterChange} options={options} />
      )}
      {tab.charts.length > 0 && (
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          {tab.charts.map((chart) => (
            <PieChartPanel key={chart.key} label={chart.label} data={pieDataMap[chart.key] || []} />
          ))}
        </div>
      )}
      {tab.tables.map((table) => (
        <div key={table.key}>
          <h3 className="mb-3 text-sm font-medium text-mauve-700">{table.label}</h3>
          {loading ? (
            <p className="text-sm text-mauve-400">Loading...</p>
          ) : (
            <SortableTable columns={table.columns} data={tableData} />
          )}
        </div>
      ))}
    </div>
  )
}
