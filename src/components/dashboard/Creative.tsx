'use client'

import { useState, useMemo } from 'react'
import type { DashboardTab } from '@/lib/types'
import { useTabQuery } from '@/hooks/useTabQuery'
import { FilterBar } from './FilterBar'
import { SortableTable } from './SortableTable'

interface CreativeProps {
  tab: DashboardTab
}

export function Creative({ tab }: CreativeProps) {
  const [filterValues, setFilterValues] = useState<Record<string, string>>({})

  const handleFilterChange = (key: string, value: string) => {
    setFilterValues((prev) => ({ ...prev, [key]: value }))
  }

  const whereClause = Object.entries(filterValues)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k} = '${v}'`)
    .join(' AND ')
  const where = whereClause ? `WHERE ${whereClause}` : ''

  const { data: tableData, loading, error } = useTabQuery(
    `SELECT creative, creative_name, format, currency, spends, impressions, cpm, clicks, ctr FROM creative_metrics ${where}`,
  )

  const { data: filterOpts } = useTabQuery(
    'SELECT DISTINCT sub_campaign, plan_line_item, format, concept, size FROM creative_metrics',
  )

  const options = useMemo(() => ({
    sub_campaign: [...new Set(filterOpts.map((r) => String(r.sub_campaign)))],
    plan_line_item: [...new Set(filterOpts.map((r) => String(r.plan_line_item)))],
    format: [...new Set(filterOpts.map((r) => String(r.format)))],
    concept: [...new Set(filterOpts.map((r) => String(r.concept)))],
    size: [...new Set(filterOpts.map((r) => String(r.size)))],
  }), [filterOpts])

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>
      )}
      {tab.filters.length > 0 && (
        <FilterBar filters={tab.filters} values={filterValues} onChange={handleFilterChange} options={options} />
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
