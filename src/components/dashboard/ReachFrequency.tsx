'use client'

import { useState, useMemo } from 'react'
import type { DashboardTab } from '@/lib/types'
import { useTabQuery } from '@/hooks/useTabQuery'
import { FilterBar } from './FilterBar'
import { SortableTable } from './SortableTable'

interface ReachFrequencyProps {
  tab: DashboardTab
}

const rfColumns = [
  { key: 'sub_campaign', label: 'Sub Campaign', sortable: true },
  { key: 'plan_line_item', label: 'Plan Line Item', sortable: true },
  { key: 'frequency', label: 'Frequency', sortable: true },
  { key: 'reach', label: 'Reach', sortable: true },
  { key: 'impressions', label: 'Impressions', sortable: true },
  { key: 'currency', label: 'Currency', sortable: true },
  { key: 'spends', label: 'Spends', sortable: true },
]

export function ReachFrequency({ tab }: ReachFrequencyProps) {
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
    `SELECT sub_campaign, plan_line_item, frequency, reach, impressions, currency, spends FROM reach_frequency ${where}`,
  )

  const { data: filterOpts } = useTabQuery(
    'SELECT DISTINCT sub_campaign, plan_line_item FROM reach_frequency',
  )

  const options = useMemo(() => ({
    sub_campaign: [...new Set(filterOpts.map((r) => String(r.sub_campaign)))],
    plan_line_item: [...new Set(filterOpts.map((r) => String(r.plan_line_item)))],
  }), [filterOpts])

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>
      )}
      {tab.filters.length > 0 && (
        <FilterBar filters={tab.filters} values={filterValues} onChange={handleFilterChange} options={options} />
      )}
      {loading ? (
        <p className="text-sm text-mauve-400">Loading...</p>
      ) : (
        <SortableTable columns={rfColumns} data={tableData} />
      )}
    </div>
  )
}
