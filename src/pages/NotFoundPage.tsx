import { Link } from 'react-router'
import StatusMessage from '../components/StatusMessage'

function NotFoundPage() {
  return (
    <section>
      <StatusMessage variant="empty" title="Сторінку не знайдено (404)." />
      <p>
        <Link to="/tasks">Повернутися до завдань</Link>
      </p>
    </section>
  )
}

export default NotFoundPage
