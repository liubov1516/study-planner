import { redirect } from 'react-router'
import type { LoaderFunctionArgs } from 'react-router'
import { sessionStore } from '../auth/sessionStore'

// Loader виконується до рендеру маршруту і не може використовувати React hooks,
// тому сесію читаємо зі sessionStore (поза React), а не з AuthContext

// Protected route: неавторизованого користувача перенаправляємо на /login.
// У ?from= запам'ятовується адреса, куди він хотів потрапити
export function requireUser({ request }: LoaderFunctionArgs) {
  if (!sessionStore.getSession()) {
    const url = new URL(request.url)
    const from = encodeURIComponent(url.pathname + url.search)
    throw redirect(`/login?from=${from}`)
  }
  return null
}

// Сторінка входу не потрібна тому, хто вже увійшов
export function redirectIfAuthenticated() {
  if (sessionStore.getSession()) {
    throw redirect('/tasks')
  }
  return null
}
