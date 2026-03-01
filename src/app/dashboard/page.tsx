'use client'

import { useDashboardConfig } from '@/hooks/useDashboardConfig'
import { DashboardShell } from '@/components/dashboard/DashboardShell'

export default function DashboardPage() {
  const { config, loading, error } = useDashboardConfig()

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-sm text-mauve-500">Loading dashboard...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <p className="text-sm font-medium text-red-600">Failed to load dashboard</p>
          <p className="mt-1 text-xs text-mauve-500">{error}</p>
        </div>
      </div>
    )
  }

  if (!config) {
    return null
  }

  return (
    <div className="rounded-xl border border-mauve-200 bg-white shadow-sm">
      <div className="border-b border-mauve-200 px-6 py-4">
        <h1 className="font-display text-2xl text-mauve-950">
          {config.dashboard_type === 'comprehensive' ? 'Comprehensive Dashboard' : 'Dashboard'}
        </h1>
      </div>
      <DashboardShell tabs={config.tabs} />
    </div>
  )
}
