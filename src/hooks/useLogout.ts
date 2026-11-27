import { useCallback } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from './useAuth'
import { useToast } from './useToast'

// Вихід із акаунта: очищує сесію і веде на сторінку входу
export function useLogout() {
  const { logout } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  return useCallback(() => {
    logout()
    showToast('info', 'Ви вийшли з акаунта.')
    navigate('/login')
  }, [logout, navigate, showToast])
}
