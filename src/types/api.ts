// DTO: форма даних, яку повертає DummyJSON (https://dummyjson.com/docs/todos)
export interface ApiTodo {
  id: number
  todo: string
  completed: boolean
  userId: number
}

export interface TodosResponse {
  todos: ApiTodo[]
  total: number
  skip: number
  limit: number
}

// Відповідь POST /auth/login (https://dummyjson.com/docs/auth)
export interface ApiAuthResponse {
  id: number
  username: string
  email: string
  firstName: string
  lastName: string
  accessToken: string
  refreshToken: string
}

// Відповідь GET /auth/me
export type ApiCurrentUser = Omit<ApiAuthResponse, 'accessToken' | 'refreshToken'>
