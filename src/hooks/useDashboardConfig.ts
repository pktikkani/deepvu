'use client'

import { useState, useEffect } from 'react'
import { fetchWithAuth } from '@/lib/api'
import type { DashboardConfigResponse } from '@/lib/types'
import { isDashboardConfigResponse } from '@/lib/types'

interface UseDashboardConfigResult {
  config: DashboardConfigResponse | null
  loading: boolean
  error: string | null
}

export function useDashboardConfig(): UseDashboardConfigResult {
  const [config, setConfig] = useState<DashboardConfigResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function fetchConfig() {
      try {
        const res = await fetchWithAuth('/api/v1/dashboards')
        if (!res.ok) throw new Error(`Failed to fetch config: ${res.status}`)
        const json = await res.json()
        if (!isDashboardConfigResponse(json)) {
          throw new Error('Invalid dashboard config response')
        }
        if (!cancelled) {
          setConfig(json)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unknown error')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchConfig()
    return () => { cancelled = true }
  }, [])

  return { config, loading, error }
}
