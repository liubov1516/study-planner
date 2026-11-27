import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import ConfirmDialog from '../components/ConfirmDialog'
import StatusMessage from '../components/StatusMessage'
import TaskDetails from '../components/TaskDetails'
import TaskFormDialog from '../components/TaskFormDialog'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useRequireAuth } from '../hooks/useRequireAuth'
import { useTaskDetails } from '../hooks/useTaskDetails'
import { useTaskMutations } from '../hooks/useTaskMutations'
import { useToast } from '../hooks/useToast'
import { toNewTask } from '../schemas/taskSchema'
import type { TaskFormData } from '../schemas/taskSchema'
import { getErrorMessage } from '../utils/errors'
import './TaskDetailsPage.scss'

function TaskDetailsContent({ id }: { id: number }) {
  const { status, task, error, retry } = useTaskDetails(id)
  const { update, remove } = useTaskMutations()
  const requireAuth = useRequireAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  useDocumentTitle(`Study Planner — завдання №${id}`)

  // Edit: той самий TaskFormDialog, але в режимі edit і з даними завдання
  async function handleEdit(data: TaskFormData): Promise<void> {
    await update(id, toNewTask(data))
    setIsEditOpen(false)
    // Завантажуємо оновлені дані без перезавантаження сторінки
    retry()
  }

  async function handleDelete() {
    if (!task) {
      return
    }
    setIsDeleting(true)
    try {
      await remove(task)
      navigate('/tasks')
    } catch (deleteError) {
      showToast('error', `Не вдалося видалити завдання. ${getErrorMessage(deleteError)}`)
      setIsDeleting(false)
      setIsDeleteOpen(false)
    }
  }

  function renderContent() {
    if (status === 'loading') {
      return <StatusMessage variant="loading" title="Loading..." />
    }
    if (status === 'error' || task === null) {
      return (
        <StatusMessage
          variant="error"
          title="Помилка завантаження."
          message={error ?? undefined}
          onRetry={retry}
        />
      )
    }
    return (
      <>
        <TaskDetails task={task} />
        <div className="task-details-page__actions">
          <button
            className="task-details-page__button"
            type="button"
            onClick={() => requireAuth(() => setIsEditOpen(true))}
          >
            Редагувати
          </button>
          <button
            className="task-details-page__button task-details-page__button--danger"
            type="button"
            onClick={() => requireAuth(() => setIsDeleteOpen(true))}
          >
            Видалити
          </button>
        </div>
        <TaskFormDialog
          open={isEditOpen}
          mode="edit"
          task={task}
          onClose={() => setIsEditOpen(false)}
          onSubmit={handleEdit}
        />
        {isDeleteOpen && (
          <ConfirmDialog
            title="Видалення завдання"
            message={`Ви дійсно хочете видалити завдання "${task.title}"?`}
            confirmLabel="Видалити"
            isBusy={isDeleting}
            onConfirm={handleDelete}
            onCancel={() => setIsDeleteOpen(false)}
          />
        )}
      </>
    )
  }

  return (
    <section className="task-details-page">
      <div className="task-details-page__header">
        <Link className="task-details-page__back" to="/tasks">
          ← До списку завдань
        </Link>
        <h2 className="task-details-page__title">Завдання №{id}</h2>
      </div>
      {renderContent()}
    </section>
  )
}

// Параметр taskId береться з URL (/tasks/:taskId)
function TaskDetailsPage() {
  const { taskId } = useParams()
  const id = Number(taskId)

  if (!Number.isInteger(id) || id <= 0) {
    return <StatusMessage variant="error" title="Некоректний номер завдання." />
  }
  // key: при переході на інше завдання сторінка завантажується з нуля
  return <TaskDetailsContent key={id} id={id} />
}

export default TaskDetailsPage
