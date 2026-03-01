import { describe, it, expect, vi, beforeEach } from 'vitest'
import { fetchWithAuth, setTokens, clearTokens, getAccessToken } from '@/lib/api'

const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

beforeEach(() => {
  clearTokens()
  mockFetch.mockReset()
})

describe('fetchWithAuth', () => {
  it('adds Bearer token to requests', async () => {
    setTokens('test-token', 'refresh-token')
    mockFetch.mockResolvedValue(new Response('{}', { status: 200 }))

    await fetchWithAuth('/api/v1/dashboards')

    const [, opts] = mockFetch.mock.calls[0]
    expect(opts.headers.get('Authorization')).toBe('Bearer test-token')
  })

  it('makes request without auth when no token set', async () => {
    mockFetch.mockResolvedValue(new Response('{}', { status: 200 }))

    await fetchWithAuth('/api/v1/dashboards')

    const [, opts] = mockFetch.mock.calls[0]
    expect(opts.headers.has('Authorization')).toBe(false)
  })

  it('calls correct URL with API base', async () => {
    mockFetch.mockResolvedValue(new Response('{}', { status: 200 }))

    await fetchWithAuth('/api/v1/dashboards')

    const [url] = mockFetch.mock.calls[0]
    expect(url).toBe('http://127.0.0.1:8000/api/v1/dashboards')
  })

  it('refreshes token on 401 and retries', async () => {
    setTokens('expired-token', 'valid-refresh')

    // First call returns 401
    mockFetch.mockResolvedValueOnce(new Response('', { status: 401 }))
    // Refresh call succeeds
    mockFetch.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          access_token: 'new-token',
          refresh_token: 'new-refresh',
          token_type: 'bearer',
          expires_in: 3600,
        }),
        { status: 200 },
      ),
    )
    // Retry with new token succeeds
    mockFetch.mockResolvedValueOnce(new Response('{"data": []}', { status: 200 }))

    const res = await fetchWithAuth('/api/v1/dashboards')

    expect(res.status).toBe(200)
    expect(mockFetch).toHaveBeenCalledTimes(3)
    expect(getAccessToken()).toBe('new-token')
  })

  it('returns 401 if refresh fails', async () => {
    setTokens('expired-token', 'bad-refresh')

    mockFetch.mockResolvedValueOnce(new Response('', { status: 401 }))
    mockFetch.mockResolvedValueOnce(new Response('', { status: 401 }))

    const res = await fetchWithAuth('/api/v1/dashboards')

    expect(res.status).toBe(401)
    expect(mockFetch).toHaveBeenCalledTimes(2)
  })
})
