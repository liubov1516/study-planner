import type { PriorityFilter, TaskFilter } from '../types/task'

const FILTERS: TaskFilter[] = ['all', 'completed', 'active']

// Дані з localStorage можуть бути будь-якими, тому перевіряємо їхню форму перед використанням
export function isTaskFilter(value: unknown): value is TaskFilter {
  return FILTERS.includes(value as TaskFilter)
}

const PRIORITY_FILTERS: PriorityFilter[] = ['all', 'low', 'medium', 'high']

export function isPriorityFilter(value: unknown): value is PriorityFilter {
  return PRIORITY_FILTERS.includes(value as PriorityFilter)
}
