import { Outlet } from 'react-router'
import Header from '../components/Header'
import ToastHost from '../components/ToastHost'
import './AppLayout.scss'

// Спільний layout: Header з навігацією, основна область (<Outlet /> показує поточну сторінку) і Toast
function AppLayout() {
  return (
    <div className="app-layout">
      <Header />
      <main className="app-layout__content">
        <Outlet />
      </main>
      <ToastHost />
    </div>
  )
}

export default AppLayout
