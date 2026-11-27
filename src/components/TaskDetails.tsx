import type { Priority, Task } from '../types/task'
import './TaskDetails.scss'

const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Низький',
  medium: 'Середній',
  high: 'Високий',
}

function formatDate(iso: string | null): string {
  if (iso === null) {
    return 'Невідомо (DummyJSON не надає дату)'
  }
  return new Date(iso).toLocaleString('uk-UA')
}

interface TaskDetailsProps {
  task: Task
}

// Лише відображення завдання. Завантаження, помилки та кнопки дій - на сторінці
function TaskDetails({ task }: TaskDetailsProps) {
  return (
    <>
      <dl className="task-details__list">
        <dt className="task-details__term">Назва</dt>
        <dd className="task-details__value">{task.title}</dd>
        <dt className="task-details__term">Опис</dt>
        <dd className="task-details__value">{task.description || '—'}</dd>
        <dt className="task-details__term">Категорія</dt>
        <dd className="task-details__value">{task.category}</dd>
        <dt className="task-details__term">Пріоритет</dt>
        <dd className="task-details__value">{PRIORITY_LABELS[task.priority]}</dd>
        <dt className="task-details__term">Стан</dt>
        <dd className="task-details__value">{task.completed ? 'Виконано' : 'Не виконано'}</dd>
        <dt className="task-details__term">Створив</dt>
        <dd className="task-details__value">{task.createdBy}</dd>
        <dt className="task-details__term">Дата створення</dt>
        <dd className="task-details__value">{formatDate(task.createdAt)}</dd>
      </dl>
      <p className="task-details__note">
        Опис, категорія, пріоритет, автор і дата є client-owned metadata: DummyJSON їх не зберігає.
      </p>
    </>
  )
}

export default TaskDetails
