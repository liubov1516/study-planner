import { Navigate } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { useLogout } from '../hooks/useLogout'
import './ProfilePage.scss'

function ProfilePage() {
  const { user, isAuthenticated } = useAuth()
  const handleLogout = useLogout()

  // Захист на випадок, якщо сесія зникла вже після входу на сторінку (основну перевірку робить loader)
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return (
    <section className="profile-page">
      <h2 className="profile-page__title">Профіль</h2>
      <dl className="profile-page__list">
        <dt className="profile-page__term">Username</dt>
        <dd className="profile-page__value">{user?.username ?? '...'}</dd>
        <dt className="profile-page__term">Email</dt>
        <dd className="profile-page__value">{user?.email ?? '...'}</dd>
        <dt className="profile-page__term">Статус</dt>
        <dd className="profile-page__value profile-page__status">Авторизовано</dd>
      </dl>
      <button className="profile-page__logout" type="button" onClick={handleLogout}>
        Logout
      </button>
    </section>
  )
}

export default ProfilePage
