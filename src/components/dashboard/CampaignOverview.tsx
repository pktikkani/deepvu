'use client'

import { useState } from 'react'
import { clsx } from 'clsx/lite'
import type { DashboardTab } from '@/lib/types'
import { useTabQuery } from '@/hooks/useTabQuery'
import { SortableTable } from './SortableTable'

interface CampaignOverviewProps {
  tab: DashboardTab
}

const overviewColumns = [
  { key: 'campaign', label: 'Campaign', sortable: true },
  { key: 'sub_campaign', label: 'Sub Campaign', sortable: true },
  { key: 'currency', label: 'Currency', sortable: true },
  { key: 'spends', label: 'Spends', sortable: true },
  { key: 'impressions', label: 'Impressions', sortable: true },
  { key: 'clicks', label: 'Clicks', sortable: true },
  { key: 'ctr', label: 'CTR', sortable: true },
  { key: 'views', label: 'Views', sortable: true },
  { key: 'vtr', label: 'VTR', sortable: true },
]

export function CampaignOverview({ tab }: CampaignOverviewProps) {
  const subTabs = tab.sub_tabs
  const [activeSubTab, setActiveSubTab] = useState(subTabs[0]?.key || '')

  const tableName = activeSubTab === 'youtube' ? 'youtube_metrics' : 'campaign_metrics'

  const { data: tableData, loading, error } = useTabQuery(
    `SELECT * FROM ${tableName}`,
  )

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>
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
      <div role="tabpanel">
        {loading ? (
          <p className="text-sm text-mauve-400">Loading...</p>
        ) : (
          <SortableTable columns={overviewColumns} data={tableData} />
        )}
      </div>
    </div>
  )
}
