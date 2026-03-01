'use client'

import { useState, useMemo } from 'react'
import { clsx } from 'clsx/lite'
import type { DashboardTab } from '@/lib/types'
import { useTabQuery } from '@/hooks/useTabQuery'
import { FilterBar } from './FilterBar'
import { PieChartPanel } from './PieChartPanel'
import { SortableTable } from './SortableTable'

interface GeoTrendsProps {
  tab: DashboardTab
}

export function GeoTrends({ tab }: GeoTrendsProps) {
  const [filterValues, setFilterValues] = useState<Record<string, string>>({})
  const subTabs = tab.sub_tabs
  const [activeSubTab, setActiveSubTab] = useState(subTabs[0]?.key || '')
  const activeSub = subTabs.find((s) => s.key === activeSubTab)

  const handleFilterChange = (key: string, value: string) => {
    setFilterValues((prev) => ({ ...prev, [key]: value }))
  }

  const whereClause = Object.entries(filterValues)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k} = '${v}'`)
    .join(' AND ')
  const where = whereClause ? `WHERE ${whereClause}` : ''

  const tableName = activeSubTab === 'city' ? 'geo_city_metrics' : 'geo_region_metrics'
  const groupCol = activeSubTab === 'city' ? 'city' : 'region'

  const { data: tableData, loading, error } = useTabQuery(
    `SELECT ${groupCol}, currency, SUM(spends) as spends, SUM(impressions) as impressions, ROUND(AVG(cpm), 2) as cpm FROM ${tableName} ${where} GROUP BY ${groupCol}, currency`,
  )

  const { data: filterOpts } = useTabQuery(
    `SELECT DISTINCT sub_campaign, plan_line_item FROM ${tableName}`,
  )

  const options = useMemo(() => ({
    sub_campaign: [...new Set(filterOpts.map((r) => String(r.sub_campaign)))],
    plan_line_item: [...new Set(filterOpts.map((r) => String(r.plan_line_item)))],
  }), [filterOpts])

  const pieData = tableData.map((r) => ({
    name: String(r[groupCol]),
    value: Number(r.spends) || 0,
  }))

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>
      )}
      {tab.filters.length > 0 && (
        <FilterBar filters={tab.filters} values={filterValues} onChange={handleFilterChange} options={options} />
      )}
      {subTabs.length > 0 && (
        <div role="tablist" className="flex gap-1">
          {subTabs.map((sub) => (
            <button
              key={sub.key}
              role="tab"
              aria-selected={sub.key === activeSubTab}
              onClick={() => setActiveSubTab(sub.key)}
              className={clsx(
                'rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
                sub.key === activeSubTab
                  ? 'bg-mauve-950 text-white'
                  : 'bg-mauve-100 text-mauve-600 hover:bg-mauve-200',
              )}
            >
              {sub.label}
            </button>
          ))}
        </div>
      )}
      {activeSub && (
        <div role="tabpanel">
          {activeSub.tables.map((table) => {
            const isSideBySide = table.layout === 'side_by_side_with_chart'
            const chart = activeSub.charts[0]

            if (isSideBySide && chart) {
              return (
                <div key={table.key} className="flex flex-col gap-6 lg:flex-row">
                  <div className="lg:w-1/3">
                    <PieChartPanel label={chart.label} data={pieData} />
                  </div>
                  <div className="lg:w-2/3">
                    {loading ? (
                      <p className="text-sm text-mauve-400">Loading...</p>
                    ) : (
                      <SortableTable columns={table.columns} data={tableData} />
                    )}
                  </div>
                </div>
              )
            }

            return (
              <div key={table.key}>
                <h3 className="mb-3 text-sm font-medium text-mauve-700">{table.label}</h3>
                {loading ? (
                  <p className="text-sm text-mauve-400">Loading...</p>
                ) : (
                  <SortableTable columns={table.columns} data={tableData} />
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
