import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import { HttpError, isAbortError } from '../api/httpClient'
import { sessionStore } from '../auth/sessionStore'
import { authRepository } from '../repositories/authRepository'
import type { LoginCredentials } from '../types/auth'
import { AuthContext } from './AuthContext'
import type { AuthContextValue } from './AuthContext'

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  // Сесія живе у sessionStore, а React лише підписується на її зміни
  const session = useSyncExternalStore(sessionStore.subscribe, sessionStore.getSession)

  const login = useCallback(async (credentials: LoginCredentials) => {
    const { accessToken } = await authRepository.login(credentials)
    sessionStore.setSession({ accessToken, user: null })
    try {
      // Дані користувача отримуємо через GET /auth/me із заголовком Authorization
      const user = await authRepository.getCurrentUser()
      sessionStore.setSession({ accessToken, user })
    } catch (error) {
      sessionStore.clearSession()
      throw error
    }
  }, [])

  const logout = useCallback(() => {
    sessionStore.clearSession()
  }, [])

  // Відновлення сесії після перезавантаження: перевіряємо збережений токен.
  // Якщо сервер його відхилив (минув термін дії), сесія скидається
  useEffect(() => {
    const stored = sessionStore.getSession()
    if (!stored) {
      return
    }
    const controller = new AbortController()
    authRepository
      .getCurrentUser(controller.signal)
      .then((user) => {
        if (sessionStore.getSession()?.accessToken === stored.accessToken) {
          sessionStore.setSession({ accessToken: stored.accessToken, user })
        }
      })
      .catch((error: unknown) => {
        if (isAbortError(error)) {
          return
        }
        if (error instanceof HttpError && (error.status === 401 || error.status === 403)) {
          sessionStore.clearSession()
        }
      })
    return () => controller.abort()
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      accessToken: session?.accessToken ?? null,
      isAuthenticated: session !== null,
      login,
      logout,
    }),
    [session, login, logout],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
