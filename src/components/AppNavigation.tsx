import { NavLink } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { useLogout } from '../hooks/useLogout'
import './AppNavigation.scss'

// NavLink сам визначає активне посилання за поточним URL
function getLinkClassName({ isActive }: { isActive: boolean }): string {
  return isActive ? 'app-navigation__link app-navigation__link--active' : 'app-navigation__link'
}

function AppNavigation() {
  const { user, isAuthenticated } = useAuth()
  const handleLogout = useLogout()

  return (
    <nav className="app-navigation" aria-label="Головна навігація">
      <NavLink className={getLinkClassName} to="/tasks">
        Tasks
      </NavLink>
      <NavLink className={getLinkClassName} to="/profile">
        Profile
      </NavLink>
      {/* Login або Logout залежно від стану сесії */}
      {isAuthenticated ? (
        <>
          {user && <span className="app-navigation__user">{user.username}</span>}
          <button className="app-navigation__link" type="button" onClick={handleLogout}>
            Logout
          </button>
        </>
      ) : (
        <NavLink className={getLinkClassName} to="/login">
          Login
        </NavLink>
      )}
    </nav>
  )
}

export default AppNavigation
