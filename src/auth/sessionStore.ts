import type { Session } from '../types/auth'
import { readStorage, removeStorage, writeStorage } from '../utils/storage'

// Сховище сесії поза React. Воно потрібне, бо loader маршруту (Data Mode) виконується
// до рендеру і не може використовувати hooks та Context.
// AuthContext підписується на це сховище, тож компоненти й loader бачать одну й ту саму сесію

const STORAGE_KEY = 'study-planner:session'

function isSession(value: unknown): value is Session {
  if (typeof value !== 'object' || value === null) {
    return false
  }
  const session = value as Record<string, unknown>
  return typeof session.accessToken === 'string' && session.accessToken !== ''
}

let session: Session | null = readStorage<Session | null>(STORAGE_KEY, null, isSession)
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((listener) => listener())
}

export const sessionStore = {
  getSession: (): Session | null => session,

  subscribe(listener: () => void): () => void {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },

  setSession(next: Session): void {
    session = next
    writeStorage(STORAGE_KEY, next)
    emit()
  },

  clearSession(): void {
    session = null
    removeStorage(STORAGE_KEY)
    emit()
  },
}
