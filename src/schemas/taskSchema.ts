import { z } from 'zod'
import type { NewTask } from '../types/task'

export const DEFAULT_CATEGORY = 'General'

// Схема форми завдання (створення і редагування)
export const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Вкажіть назву завдання')
    .max(100, 'Назва має містити не більше 100 символів'),
  description: z.string().trim().max(300, 'Опис має містити не більше 300 символів'),
  category: z.string().trim().max(50, 'Категорія має містити не більше 50 символів'),
  priority: z.enum(['low', 'medium', 'high']),
})

export type TaskFormData = z.infer<typeof taskSchema>

// Порожня категорія замінюється значенням за замовчуванням
export function toNewTask(data: TaskFormData): NewTask {
  return { ...data, category: data.category || DEFAULT_CATEGORY }
}
