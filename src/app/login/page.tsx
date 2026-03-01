'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { Container } from '@/components/elements/container'

export default function LoginPage() {
  const [email, setEmail] = useState('dev@example.com')
  const [role, setRole] = useState('advertiser_admin')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { login } = useAuth()
  const router = useRouter()

  const handleDevLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/dev-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, role }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.detail || 'Login failed')
      }

      const data = await res.json()
      login(data.access_token, '')
      router.push('/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-mauve-100">
      <Container>
        <div className="mx-auto max-w-sm">
          <h1 className="mb-2 font-display text-3xl text-mauve-950">DeepVu</h1>
          <p className="mb-8 text-sm text-mauve-600">
            Dev login — generates a JWT automatically.
          </p>

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleDevLogin} className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-medium text-mauve-700">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-mauve-300 bg-white px-3 py-2 text-sm text-mauve-950 focus:border-mauve-500 focus:outline-none focus:ring-1 focus:ring-mauve-500"
              />
            </div>
            <div>
              <label htmlFor="role" className="mb-1 block text-sm font-medium text-mauve-700">
                Role
              </label>
              <select
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-lg border border-mauve-300 bg-white px-3 py-2 text-sm text-mauve-950 focus:border-mauve-500 focus:outline-none focus:ring-1 focus:ring-mauve-500"
              >
                <option value="advertiser_admin">Advertiser Admin</option>
                <option value="analyst">Analyst</option>
                <option value="viewer">Viewer</option>
                <option value="platform_admin">Platform Admin</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-mauve-950 px-4 py-2 text-sm font-medium text-white hover:bg-mauve-800 disabled:opacity-50"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-mauve-400">
            Tenant: 10000000-...0001 (comprehensive)
          </p>
        </div>
      </Container>
    </div>
  )
}
