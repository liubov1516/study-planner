import { useEffect, useRef, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { taskSchema } from '../schemas/taskSchema'
import type { TaskFormData } from '../schemas/taskSchema'
import type { Task } from '../types/task'
import { getErrorMessage } from '../utils/errors'
import './TaskFormDialog.scss'

export interface TaskFormDialogProps {
  open: boolean
  // create: нове завдання, edit: форма заповнюється даними task
  mode: 'create' | 'edit'
  task?: Task
  onClose: () => void
  // Якщо Promise відхилено, діалог лишається відкритим і показує помилку
  onSubmit: (data: TaskFormData) => Promise<void>
}

const emptyValues: TaskFormData = { title: '', description: '', category: '', priority: 'medium' }

function getDefaultValues(mode: 'create' | 'edit', task?: Task): TaskFormData {
  if (mode === 'edit' && task) {
    return {
      title: task.title,
      description: task.description,
      category: task.category,
      priority: task.priority,
    }
  }
  return emptyValues
}

// Одна форма для двох сценаріїв. Поки діалог закритий, він не рендериться,
// тому при кожному відкритті форма починає з нових початкових значень
function TaskFormDialog({ open, ...props }: TaskFormDialogProps) {
  if (!open) {
    return null
  }
  return <TaskFormDialogContent {...props} />
}

function TaskFormDialogContent({
  mode,
  task,
  onClose,
  onSubmit,
}: Omit<TaskFormDialogProps, 'open'>) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [serverError, setServerError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: getDefaultValues(mode, task),
  })

  // Нативний <dialog> у модальному режимі: фокус залишається всередині діалогу,
  // решта сторінки неактивна, а Escape викликає подію cancel
  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) {
      dialog.showModal()
    }
    return () => {
      if (dialog?.open) {
        dialog.close()
      }
    }
  }, [])

  async function submit(data: TaskFormData) {
    setServerError('')
    try {
      await onSubmit(data)
    } catch (error) {
      setServerError(getErrorMessage(error))
    }
  }

  const title = mode === 'create' ? 'Нове завдання' : 'Редагування завдання'

  return (
    <dialog
      ref={dialogRef}
      className="task-dialog"
      aria-labelledby="task-dialog-title"
      onCancel={(event) => {
        // Escape: закриваємо через наш стан (під час відправлення не закриваємо)
        event.preventDefault()
        if (!isSubmitting) {
          onClose()
        }
      }}
    >
      <form className="task-dialog__form" onSubmit={handleSubmit(submit)} noValidate>
        <h2 id="task-dialog-title" className="task-dialog__title">
          {title}
        </h2>

        <div className="task-dialog__field">
          <label className="task-dialog__label" htmlFor="task-dialog-name">
            Назва
          </label>
          <input
            id="task-dialog-name"
            className={
              errors.title ? 'task-dialog__input task-dialog__input--invalid' : 'task-dialog__input'
            }
            type="text"
            aria-invalid={errors.title !== undefined}
            aria-describedby={errors.title ? 'task-dialog-name-error' : undefined}
            {...register('title')}
          />
          {errors.title && (
            <p id="task-dialog-name-error" className="task-dialog__error" role="alert">
              {errors.title.message}
            </p>
          )}
        </div>

        <div className="task-dialog__field">
          <label className="task-dialog__label" htmlFor="task-dialog-description">
            Опис
          </label>
          <input
            id="task-dialog-description"
            className="task-dialog__input"
            type="text"
            {...register('description')}
          />
          {errors.description && (
            <p className="task-dialog__error" role="alert">
              {errors.description.message}
            </p>
          )}
        </div>

        <div className="task-dialog__field">
          <label className="task-dialog__label" htmlFor="task-dialog-category">
            Категорія
          </label>
          <input
            id="task-dialog-category"
            className="task-dialog__input"
            type="text"
            placeholder="General"
            {...register('category')}
          />
          {errors.category && (
            <p className="task-dialog__error" role="alert">
              {errors.category.message}
            </p>
          )}
        </div>

        <div className="task-dialog__field">
          <label className="task-dialog__label" htmlFor="task-dialog-priority">
            Пріоритет
          </label>
          <select
            id="task-dialog-priority"
            className="task-dialog__input"
            {...register('priority')}
          >
            <option value="low">Низький</option>
            <option value="medium">Середній</option>
            <option value="high">Високий</option>
          </select>
        </div>

        {serverError && (
          <p className="task-dialog__server-error" role="alert">
            {serverError}
          </p>
        )}

        <div className="task-dialog__actions">
          <button
            className="task-dialog__button"
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
          >
            Скасувати
          </button>
          <button
            className="task-dialog__button task-dialog__button--primary"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Збереження...' : mode === 'create' ? 'Додати' : 'Зберегти'}
          </button>
        </div>
      </form>
    </dialog>
  )
}

export default TaskFormDialog
