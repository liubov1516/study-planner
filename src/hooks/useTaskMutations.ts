import { useCallback } from 'react'
import { taskRepository } from '../repositories/taskRepository'
import type { NewTask, Task } from '../types/task'
import { useToast } from './useToast'

// Зміни одного завдання (використовує сторінка деталей). Помилки не перехоплюються:
// їх обробляє той, хто викликає, і може показати біля форми або в Toast
export function useTaskMutations() {
  const { showToast } = useToast()

  const update = useCallback(
    async (id: number, changes: NewTask): Promise<Task> => {
      const task = await taskRepository.update(id, changes)
      showToast('success', `Завдання "${task.title}" оновлено.`)
      return task
    },
    [showToast],
  )

  const remove = useCallback(
    async (task: Task): Promise<void> => {
      await taskRepository.delete(task.id)
      showToast('success', `Завдання "${task.title}" видалено.`)
    },
    [showToast],
  )

  return { update, remove }
}
