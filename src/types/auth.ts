export interface AuthUser {
  id: number
  username: string
  email: string
  firstName: string
  lastName: string
}

export interface LoginCredentials {
  username: string
  password: string
}

// Сесія: токен доступу і поточний користувач
export interface Session {
  accessToken: string
  user: AuthUser | null
}
