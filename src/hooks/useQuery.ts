'use client'

import { useState, useCallback } from 'react'
import { fetchWithAuth } from '@/lib/api'
import type { QueryResponse } from '@/lib/types'

interface UseQueryResult {
  data: Record<string, unknown>[] | null
  rowCount: number
  cached: boolean
  loading: boolean
  error: string | null
  execute: (sql: string, params?: Record<string, string>) => Promise<void>
}

export function useQuery(): UseQueryResult {
  const [data, setData] = useState<Record<string, unknown>[] | null>(null)
  const [rowCount, setRowCount] = useState(0)
  const [cached, setCached] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const execute = useCallback(async (sql: string, params: Record<string, string> = {}) => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetchWithAuth('/api/v1/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sql, params }),
      })
      if (!res.ok) {
        throw new Error(`Query failed: ${res.status}`)
      }
      const json: QueryResponse = await res.json()
      setData(json.data)
      setRowCount(json.row_count)
      setCached(json.cached)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
      setData(null)
    } finally {
      setLoading(false)
    }
  }, [])

  return { data, rowCount, cached, loading, error, execute }
}
