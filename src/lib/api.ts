const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'

let accessToken: string | null = null
let refreshToken: string | null = null
let tenantId: string | null = null

export function setTokens(access: string, refresh: string) {
  accessToken = access
  refreshToken = refresh
  // Parse tenant_id from JWT payload
  try {
    const payload = JSON.parse(atob(access.split('.')[1]))
    tenantId = payload.tenant_id || null
  } catch {
    tenantId = null
  }
}

export function getAccessToken() {
  return accessToken
}

export function clearTokens() {
  accessToken = null
  refreshToken = null
  tenantId = null
}

async function refreshAccessToken(): Promise<boolean> {
  if (!refreshToken) return false
  try {
    const res = await fetch(`${API_BASE}/api/v1/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
    })
    if (!res.ok) return false
    const data = await res.json()
    accessToken = data.access_token
    refreshToken = data.refresh_token
    return true
  } catch {
    return false
  }
}

export async function fetchWithAuth(
  path: string,
  options: RequestInit = {},
): Promise<Response> {
  const url = `${API_BASE}${path}`
  const headers = new Headers(options.headers)
  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`)
  }
  if (tenantId) {
    headers.set('X-Tenant-ID', tenantId)
  }

  let res = await fetch(url, { ...options, headers })

  if (res.status === 401 && refreshToken) {
    const refreshed = await refreshAccessToken()
    if (refreshed) {
      headers.set('Authorization', `Bearer ${accessToken}`)
      res = await fetch(url, { ...options, headers })
    }
  }

  return res
}
