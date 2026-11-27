// Єдине місце, яке знає про fetch, базову адресу та обробку HTTP-статусів.
// Компоненти й hooks цього модуля напряму не використовують: вони працюють через repository.

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

interface RequestOptions {
  method?: HttpMethod
  body?: unknown
  // Сигнал AbortController: дозволяє скасувати запит, який ще виконується
  signal?: AbortSignal
  // Запит потребує авторизації: додається заголовок Authorization: Bearer <token>
  auth?: boolean
}

type ExtraOptions = Pick<RequestOptions, 'signal' | 'auth'>

// Токен не зберігається в цьому модулі: його постачає функція, яку задає застосунок (див. main.tsx).
// Так логіка заголовка Authorization зосереджена в одному місці
let accessTokenProvider: () => string | null = () => null

export function setAccessTokenProvider(provider: () => string | null): void {
  accessTokenProvider = provider
}

// Помилка відповіді сервера (статус не 2xx). Вищий рівень може показати її користувачу
export class HttpError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'HttpError'
    this.status = status
  }
}

// Помилка 401: дія потребує входу в акаунт
export class AuthRequiredError extends HttpError {
  constructor() {
    super(401, 'Для цієї дії потрібно увійти в акаунт.')
    this.name = 'AuthRequiredError'
  }
}

// Перевіряє наявність сесії і повертає токен. Використовується перед захищеними діями
export function assertAuthenticated(): string {
  const token = accessTokenProvider()
  if (!token) {
    throw new AuthRequiredError()
  }
  return token
}

function buildUrl(path: string): string {
  const baseUrl = import.meta.env.VITE_API_URL
  if (!baseUrl) {
    throw new Error('Не задано VITE_API_URL. Створіть файл .env за прикладом .env.example.')
  }
  return `${baseUrl.replace(/\/+$/, '')}${path}`
}

// DummyJSON повертає помилку у форматі { "message": "..." }
async function readErrorMessage(response: Response): Promise<string> {
  try {
    const data: unknown = await response.json()
    if (typeof data === 'object' && data !== null && 'message' in data) {
      const { message } = data as { message: unknown }
      if (typeof message === 'string') {
        return message
      }
    }
  } catch {
    // Тіло відповіді не JSON: використаємо статус
  }
  return response.statusText || `HTTP ${response.status}`
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, signal, auth = false } = options

  const headers: Record<string, string> = {}
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }
  if (auth) {
    headers.Authorization = `Bearer ${assertAuthenticated()}`
  }

  const response = await fetch(buildUrl(path), {
    method,
    signal,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  // fetch не кидає помилку для статусів 4xx/5xx, тому response.ok перевіряємо самі
  if (!response.ok) {
    throw new HttpError(response.status, await readErrorMessage(response))
  }
  return (await response.json()) as T
}

export const httpClient = {
  get: <T>(path: string, options?: ExtraOptions) => request<T>(path, options),
  post: <T>(path: string, body: unknown, options?: ExtraOptions) =>
    request<T>(path, { ...options, method: 'POST', body }),
  put: <T>(path: string, body: unknown, options?: ExtraOptions) =>
    request<T>(path, { ...options, method: 'PUT', body }),
  patch: <T>(path: string, body: unknown, options?: ExtraOptions) =>
    request<T>(path, { ...options, method: 'PATCH', body }),
  delete: <T>(path: string, options?: ExtraOptions) =>
    request<T>(path, { ...options, method: 'DELETE' }),
}

// Скасований запит не є помилкою завантаження: його не треба показувати користувачу
export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}
