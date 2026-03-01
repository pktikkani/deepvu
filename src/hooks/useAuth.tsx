'use client'

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import { setTokens as setApiTokens, clearTokens as clearApiTokens } from '@/lib/api'

interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
}

interface AuthContextValue extends AuthState {
  login: (accessToken: string, refreshToken: string) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState>({
    accessToken: null,
    refreshToken: null,
    isAuthenticated: false,
  })

  const login = useCallback((accessToken: string, refreshToken: string) => {
    setApiTokens(accessToken, refreshToken)
    setAuth({ accessToken, refreshToken, isAuthenticated: true })
  }, [])

  const logout = useCallback(() => {
    clearApiTokens()
    setAuth({ accessToken: null, refreshToken: null, isAuthenticated: false })
  }, [])

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
