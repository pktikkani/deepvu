'use client'

import { useState } from 'react'
import { clsx } from 'clsx/lite'
import type { DashboardTab } from '@/lib/types'
import { TabContent } from './TabContent'

interface DashboardShellProps {
  tabs: DashboardTab[]
}

export function DashboardShell({ tabs }: DashboardShellProps) {
  const sorted = [...tabs].sort((a, b) => a.order - b.order)
  const [activeKey, setActiveKey] = useState(sorted[0]?.key || '')

  const activeTab = sorted.find((t) => t.key === activeKey)

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div role="tablist" className="flex gap-1 border-b border-mauve-200 px-4">
        {sorted.map((tab) => (
          <button
            key={tab.key}
            role="tab"
            aria-selected={tab.key === activeKey}
            onClick={() => setActiveKey(tab.key)}
            className={clsx(
              'px-4 py-2.5 text-sm font-medium transition-colors',
              tab.key === activeKey
                ? 'border-b-2 border-mauve-950 text-mauve-950'
                : 'text-mauve-500 hover:text-mauve-700',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="flex-1 overflow-auto p-6">
        {activeTab && <TabContent tab={activeTab} />}
      </div>
    </div>
  )
}
