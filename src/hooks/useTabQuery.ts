'use client'

import { useState, useEffect, useCallback } from 'react'
import { fetchWithAuth } from '@/lib/api'
import type { QueryResponse } from '@/lib/types'

interface UseTabQueryResult {
  data: Record<string, unknown>[]
  loading: boolean
  error: string | null
  refetch: () => void
}

export function useTabQuery(sql: string, params: Record<string, string> = {}): UseTabQueryResult {
  const [data, setData] = useState<Record<string, unknown>[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [trigger, setTrigger] = useState(0)

  const refetch = useCallback(() => setTrigger((t) => t + 1), [])

  useEffect(() => {
    if (!sql) {
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)
    setError(null)

    async function run() {
      try {
        const res = await fetchWithAuth('/api/v1/query', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sql, params }),
        })
        if (!res.ok) {
          const text = await res.text()
          throw new Error(text || `Query failed: ${res.status}`)
        }
        const json: QueryResponse = await res.json()
        if (!cancelled) setData(json.data)
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Query error')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    run()
    return () => { cancelled = true }
  }, [sql, JSON.stringify(params), trigger])

  return { data, loading, error, refetch }
}
