import { useState } from 'react'
import { useNavigate } from 'react-router'
import ConfirmDialog from '../components/ConfirmDialog'
import Pagination from '../components/Pagination'
import StatusMessage from '../components/StatusMessage'
import TaskFilters from '../components/TaskFilters'
import TaskFormDialog from '../components/TaskFormDialog'
import TaskList from '../components/TaskList'
import TaskSearch from '../components/TaskSearch'
import TaskStats from '../components/TaskStats'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useRequireAuth } from '../hooks/useRequireAuth'
import { useTaskListParams } from '../hooks/useTaskListParams'
import { PAGE_SIZE, useTasks } from '../hooks/useTasks'
import { toNewTask } from '../schemas/taskSchema'
import type { TaskFormData } from '../schemas/taskSchema'
import type { Task, TaskFilter } from '../types/task'
import './TasksPage.scss'

const SEARCH_DELAY_MS = 400

function TasksPage() {
  // Сторінка і фільтри живуть в URL (query params), а не в окремому state
  const { page, status: statusFilter, priority, setPage, setStatus, setPriority } =
    useTaskListParams()
  const navigate = useNavigate()
  const requireAuth = useRequireAuth()
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [search, setSearch] = useState('')
  // На сервер йде значення із затримкою (debounce), а не кожна літера
  const query = useDebouncedValue(search.trim(), SEARCH_DELAY_MS)

  // Server state: дані з API
  const { status, tasks, total, error, reload, busyIds, create, toggle, remove } = useTasks(
    page,
    query,
  )

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  useDocumentTitle(`Study Planner — сторінка ${page}`)

  // Derived state: усе обчислюється під час рендеру з tasks
  const priorityTasks = tasks.filter((task) => priority === 'all' || task.priority === priority)
  const completedCount = priorityTasks.filter((task) => task.completed).length
  const counts: Record<TaskFilter, number> = {
    all: priorityTasks.length,
    completed: completedCount,
    active: priorityTasks.length - completedCount,
  }
  const visibleTasks = priorityTasks.filter((task) => {
    if (statusFilter === 'completed') {
      return task.completed
    }
    if (statusFilter === 'active') {
      return !task.completed
    }
    return true
  })

  // Create: TaskFormDialog викликає цю функцію, а при помилці лишається відкритим
  async function handleCreate(data: TaskFormData): Promise<void> {
    await create(toNewTask(data))
    setIsCreateOpen(false)
    // Нове завдання показується на початку першої сторінки без пошуку
    setPage(1)
    setSearch('')
  }

  function handleSearchChange(value: string) {
    setSearch(value)
    // Новий пошук завжди починається з першої сторінки
    setPage(1)
  }

  async function handleConfirmDelete() {
    if (!taskToDelete) {
      return
    }
    setIsDeleting(true)
    const ok = await remove(taskToDelete)
    setIsDeleting(false)
    if (ok) {
      // Якщо видалено останнє завдання на сторінці, повертаємось на попередню
      if (tasks.length === 1 && page > 1) {
        setPage(page - 1)
      }
    }
    setTaskToDelete(null)
  }

  function renderList() {
    if (status === 'loading') {
      return <StatusMessage variant="loading" title="Loading..." />
    }
    if (status === 'error') {
      return (
        <StatusMessage
          variant="error"
          title="Помилка завантаження."
          message={error ?? undefined}
          onRetry={reload}
        />
      )
    }
    if (tasks.length === 0) {
      return (
        <StatusMessage
          variant="empty"
          title="Завдань не знайдено."
          message={query ? `За запитом "${query}" нічого немає.` : undefined}
        />
      )
    }
    if (visibleTasks.length === 0) {
      return <StatusMessage variant="empty" title="За цим фільтром на цій сторінці завдань немає." />
    }
    return (
      <TaskList
        tasks={visibleTasks}
        busyIds={busyIds}
        onOpen={(task) => navigate(`/tasks/${task.id}`)}
        onToggle={(task) => requireAuth(() => void toggle(task))}
        onDelete={(task) => requireAuth(() => setTaskToDelete(task))}
      />
    )
  }

  return (
    <section className="tasks-page">
      <div className="tasks-page__header">
        <h2 className="tasks-page__title">Завдання</h2>
        <button
          className="tasks-page__add"
          type="button"
          aria-label="Додати завдання"
          title="Додати завдання"
          onClick={() => requireAuth(() => setIsCreateOpen(true))}
        >
          +
        </button>
      </div>
      <TaskStats total={total} tasks={tasks} />
      <TaskSearch value={search} onChange={handleSearchChange} />
      <TaskFilters
        status={statusFilter}
        priority={priority}
        counts={counts}
        onStatusChange={setStatus}
        onPriorityChange={setPriority}
      />
      <div className="tasks-page__list">{renderList()}</div>
      <Pagination page={page} totalPages={totalPages} total={total} onPageChange={setPage} />
      <TaskFormDialog
        open={isCreateOpen}
        mode="create"
        onClose={() => setIsCreateOpen(false)}
        onSubmit={handleCreate}
      />
      {taskToDelete && (
        <ConfirmDialog
          title="Видалення завдання"
          message={`Ви дійсно хочете видалити завдання "${taskToDelete.title}"?`}
          confirmLabel="Видалити"
          isBusy={isDeleting}
          onConfirm={handleConfirmDelete}
          onCancel={() => setTaskToDelete(null)}
        />
      )}
    </section>
  )
}

export default TasksPage
