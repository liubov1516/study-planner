export type Priority = 'low' | 'medium' | 'high'

export interface Task {
  id: number
  title: string
  description: string
  completed: boolean
  priority: Priority
  category: string
  // Client-owned metadata: хто створив завдання. Для завдань із DummyJSON це userId із API,
  // для створених у застосунку - ім'я користувача, який виконав вхід
  createdBy: string
  // Client-owned metadata: DummyJSON не надає дату створення. Для завдань, створених у цьому
  // застосунку, це ISO-дата, для завдань із сервера - null (дата невідома)
  createdAt: string | null
}

// Дані, які користувач вводить у формі: решту (id, completed, createdBy, createdAt) додає застосунок
export type NewTask = Omit<Task, 'id' | 'completed' | 'createdBy' | 'createdAt'>

export type TaskFilter = 'all' | 'completed' | 'active'

// Часткова зміна завдання (будь-яке поле, крім id)
export type TaskChanges = Partial<Omit<Task, 'id'>>

export interface TaskPage {
  tasks: Task[]
  // Скільки завдань усього (для розрахунку кількості сторінок)
  total: number
}

export interface TaskListParams {
  limit: number
  skip: number
  // Пошук за назвою (на сервері)
  query?: string
  signal?: AbortSignal
}

export type PriorityFilter = Priority | 'all'
