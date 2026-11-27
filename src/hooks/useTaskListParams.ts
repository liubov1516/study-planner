import { useCallback } from 'react'
import { useSearchParams } from 'react-router'
import type { PriorityFilter, TaskFilter } from '../types/task'
import { isPriorityFilter, isTaskFilter } from '../utils/guards'

interface ListParamChanges {
  status?: TaskFilter
  priority?: PriorityFilter
  page?: number
}

// Фільтри списку живуть в URL: /tasks?status=completed&priority=high&page=2.
// URL є єдиним джерелом правди: окремого state для них немає, а після оновлення сторінки вони зберігаються
export function useTaskListParams() {
  const [searchParams, setSearchParams] = useSearchParams()

  // Значення з URL можуть бути будь-якими (їх можна ввести вручну), тому перевіряємо їх
  const rawStatus = searchParams.get('status')
  const rawPriority = searchParams.get('priority')
  const rawPage = Number(searchParams.get('page'))

  const status: TaskFilter = isTaskFilter(rawStatus) ? rawStatus : 'all'
  const priority: PriorityFilter = isPriorityFilter(rawPriority) ? rawPriority : 'all'
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1

  const update = useCallback(
    (changes: ListParamChanges) => {
      setSearchParams((previous) => {
        const next = new URLSearchParams(previous)
        if (changes.status !== undefined) {
          setOrDelete(next, 'status', changes.status, 'all')
        }
        if (changes.priority !== undefined) {
          setOrDelete(next, 'priority', changes.priority, 'all')
        }
        if (changes.page !== undefined) {
          setOrDelete(next, 'page', String(changes.page), '1')
        }
        return next
      })
    },
    [setSearchParams],
  )

  return {
    status,
    priority,
    page,
    setStatus: useCallback((value: TaskFilter) => update({ status: value }), [update]),
    setPriority: useCallback((value: PriorityFilter) => update({ priority: value }), [update]),
    setPage: useCallback((value: number) => update({ page: value }), [update]),
  }
}

// Значення за замовчуванням в URL не записуємо, щоб адреса лишалась короткою
function setOrDelete(params: URLSearchParams, key: string, value: string, defaultValue: string) {
  if (value === defaultValue) {
    params.delete(key)
  } else {
    params.set(key, value)
  }
}
