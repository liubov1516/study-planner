import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { setAccessTokenProvider } from './api/httpClient.ts'
import { sessionStore } from './auth/sessionStore.ts'
import { AuthProvider } from './context/AuthProvider.tsx'
import { ToastProvider } from './context/ToastProvider.tsx'
import { router } from './routes/router.tsx'
import './styles/global.scss'

// Єдине місце, де API client дізнається про токен: заголовок Authorization формується в httpClient
setAccessTokenProvider(() => sessionStore.getSession()?.accessToken ?? null)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ToastProvider>
  </StrictMode>,
)
