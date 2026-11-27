import type { PriorityFilter, TaskFilter } from '../types/task'
import './TaskFilters.scss'

const STATUS_FILTERS: { value: TaskFilter; label: string }[] = [
  { value: 'all', label: 'Всі' },
  { value: 'completed', label: 'Виконані' },
  { value: 'active', label: 'Не виконані' },
]

const PRIORITY_OPTIONS: { value: PriorityFilter; label: string }[] = [
  { value: 'all', label: 'Усі пріоритети' },
  { value: 'high', label: 'Високий' },
  { value: 'medium', label: 'Середній' },
  { value: 'low', label: 'Низький' },
]

interface TaskFiltersProps {
  status: TaskFilter
  priority: PriorityFilter
  // Кількість завдань поточної сторінки для кожного статусу
  counts: Record<TaskFilter, number>
  onStatusChange: (status: TaskFilter) => void
  onPriorityChange: (priority: PriorityFilter) => void
}

// Фільтри беруть значення з URL (query params) і лише повідомляють про зміну
function TaskFilters({
  status,
  priority,
  counts,
  onStatusChange,
  onPriorityChange,
}: TaskFiltersProps) {
  return (
    <div className="task-filters" role="group" aria-label="Фільтр завдань">
      {STATUS_FILTERS.map(({ value, label }) => (
        <button
          key={value}
          className={
            value === status
              ? 'task-filters__button task-filters__button--active'
              : 'task-filters__button'
          }
          type="button"
          aria-pressed={value === status}
          onClick={() => onStatusChange(value)}
        >
          {label} ({counts[value]})
        </button>
      ))}
      <label className="visually-hidden" htmlFor="priority-filter">
        Пріоритет
      </label>
      <select
        id="priority-filter"
        className="task-filters__select"
        value={priority}
        onChange={(event) => onPriorityChange(event.target.value as PriorityFilter)}
      >
        {PRIORITY_OPTIONS.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </div>
  )
}

export default TaskFilters
