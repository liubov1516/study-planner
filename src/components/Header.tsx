import { Link } from 'react-router'
import AppNavigation from './AppNavigation'
import './Header.scss'

function Header() {
  return (
    <header className="header">
      <div className="header__brand">
        <Link className="header__title" to="/tasks">
          Study Planner
        </Link>
        <p className="header__subtitle">Простий планувальник навчальних завдань</p>
      </div>
      <AppNavigation />
    </header>
  )
}

export default Header
