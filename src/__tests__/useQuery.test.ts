import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useQuery } from '@/hooks/useQuery'

const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

beforeEach(() => {
  mockFetch.mockReset()
})

describe('useQuery', () => {
  it('starts with empty state', () => {
    const { result } = renderHook(() => useQuery())
    expect(result.current.data).toBeNull()
    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBeNull()
  })

  it('executes query and returns data', async () => {
    mockFetch.mockResolvedValue(
      new Response(JSON.stringify({ data: [{ id: 1 }], row_count: 1, cached: false }), { status: 200 }),
    )

    const { result } = renderHook(() => useQuery())

    await act(async () => {
      await result.current.execute('SELECT * FROM campaigns')
    })

    expect(result.current.data).toEqual([{ id: 1 }])
    expect(result.current.rowCount).toBe(1)
    expect(result.current.cached).toBe(false)
    expect(result.current.loading).toBe(false)
  })

  it('posts to /api/v1/query with SQL and params', async () => {
    mockFetch.mockResolvedValue(
      new Response(JSON.stringify({ data: [], row_count: 0, cached: false }), { status: 200 }),
    )

    const { result } = renderHook(() => useQuery())

    await act(async () => {
      await result.current.execute('SELECT * FROM t WHERE id = :id', { id: '123' })
    })

    const [url, opts] = mockFetch.mock.calls[0]
    expect(url).toContain('/api/v1/query')
    expect(opts.method).toBe('POST')
    expect(JSON.parse(opts.body)).toEqual({ sql: 'SELECT * FROM t WHERE id = :id', params: { id: '123' } })
  })

  it('sets error on failure', async () => {
    mockFetch.mockResolvedValue(new Response('', { status: 500 }))

    const { result } = renderHook(() => useQuery())

    await act(async () => {
      await result.current.execute('BAD QUERY')
    })

    expect(result.current.error).toBe('Query failed: 500')
    expect(result.current.data).toBeNull()
  })
})
