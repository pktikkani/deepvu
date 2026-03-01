'use client'

import type { DashboardTab } from '@/lib/types'
import { useTabQuery } from '@/hooks/useTabQuery'
import { SortableTable } from './SortableTable'

interface PlacementsProps {
  tab: DashboardTab
}

const placementColumns = [
  { key: 'placement', label: 'Placement', sortable: true },
  { key: 'currency', label: 'Currency', sortable: true },
  { key: 'spends', label: 'Spends', sortable: true },
  { key: 'impressions', label: 'Impressions', sortable: true },
  { key: 'clicks', label: 'Clicks', sortable: true },
  { key: 'ctr', label: 'CTR', sortable: true },
  { key: 'views', label: 'Views', sortable: true },
  { key: 'vtr', label: 'VTR', sortable: true },
  { key: 'cpm', label: 'CPM', sortable: true },
]

export function Placements({ tab }: PlacementsProps) {
  const { data: tableData, loading, error } = useTabQuery(
    'SELECT placement, currency, spends, impressions, clicks, ctr, views, vtr, cpm FROM placement_metrics',
  )

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>
      )}
      {tab.tables.length > 0 ? (
        tab.tables.map((table) => (
          <div key={table.key}>
            <h3 className="mb-3 text-sm font-medium text-mauve-700">{table.label}</h3>
            {loading ? (
              <p className="text-sm text-mauve-400">Loading...</p>
            ) : (
              <SortableTable columns={table.columns} data={tableData} />
            )}
          </div>
        ))
      ) : (
        <>
          {loading ? (
            <p className="text-sm text-mauve-400">Loading...</p>
          ) : (
            <SortableTable columns={placementColumns} data={tableData} />
          )}
        </>
      )}
    </div>
  )
}
