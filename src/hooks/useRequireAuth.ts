import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useAuth } from './useAuth'
import { useToast } from './useToast'

// Перевірка авторизації перед захищеною дією (створення, редагування, видалення).
// Гість отримує повідомлення і потрапляє на /login, а після входу повертається на цю ж сторінку
export function useRequireAuth() {
  const { isAuthenticated } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  return useCallback(
    (action: () => void) => {
      if (isAuthenticated) {
        action()
        return
      }
      showToast('error', 'Для цієї дії потрібно увійти в акаунт.')
      const from = encodeURIComponent(location.pathname + location.search)
      navigate(`/login?from=${from}`)
    },
    [isAuthenticated, location.pathname, location.search, navigate, showToast],
  )
}
