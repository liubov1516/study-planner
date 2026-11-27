import { createBrowserRouter, redirect } from 'react-router'
import AppLayout from '../layouts/AppLayout'
import LoginPage from '../pages/LoginPage'
import NotFoundPage from '../pages/NotFoundPage'
import ProfilePage from '../pages/ProfilePage'
import TaskDetailsPage from '../pages/TaskDetailsPage'
import TasksPage from '../pages/TasksPage'
import { redirectIfAuthenticated, requireUser } from './loaders'

// Data Mode: маршрути описано одним об'єктом, а layout є батьківським route з children
export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      // "/" перенаправляє на "/tasks"
      { index: true, loader: () => redirect('/tasks') },
      { path: 'tasks', element: <TasksPage /> },
      // Динамічний сегмент :taskId доступний через useParams
      { path: 'tasks/:taskId', element: <TaskDetailsPage /> },
      { path: 'login', element: <LoginPage />, loader: redirectIfAuthenticated },
      // Protected route: loader requireUser перенаправляє неавторизованого користувача на /login
      { path: 'profile', element: <ProfilePage />, loader: requireUser },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
