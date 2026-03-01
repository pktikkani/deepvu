import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useDashboardConfig } from '@/hooks/useDashboardConfig'
import type { DashboardConfigResponse } from '@/lib/types'

const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

const mockConfig: DashboardConfigResponse = {
  dashboard_type: 'comprehensive',
  tabs: [
    {
      key: 'campaign_overview',
      label: 'Campaign Overview',
      order: 1,
      sub_tabs: [],
      filters: [],
      charts: [],
      tables: [],
    },
  ],
}

beforeEach(() => {
  mockFetch.mockReset()
})

describe('useDashboardConfig', () => {
  it('fetches config on mount', async () => {
    mockFetch.mockResolvedValue(new Response(JSON.stringify(mockConfig), { status: 200 }))

    const { result } = renderHook(() => useDashboardConfig())

    expect(result.current.loading).toBe(true)

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.config).toEqual(mockConfig)
    expect(result.current.error).toBeNull()
  })

  it('calls GET /api/v1/dashboards', async () => {
    mockFetch.mockResolvedValue(new Response(JSON.stringify(mockConfig), { status: 200 }))

    renderHook(() => useDashboardConfig())

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalled()
    })

    const [url] = mockFetch.mock.calls[0]
    expect(url).toContain('/api/v1/dashboards')
  })

  it('sets error on fetch failure', async () => {
    mockFetch.mockResolvedValue(new Response('', { status: 500 }))

    const { result } = renderHook(() => useDashboardConfig())

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.error).toBe('Failed to fetch config: 500')
    expect(result.current.config).toBeNull()
  })

  it('sets error for invalid response shape', async () => {
    mockFetch.mockResolvedValue(new Response(JSON.stringify({ wrong: true }), { status: 200 }))

    const { result } = renderHook(() => useDashboardConfig())

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.error).toBe('Invalid dashboard config response')
  })
})
