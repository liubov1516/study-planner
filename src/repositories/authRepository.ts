import { httpClient } from '../api/httpClient'
import type { ApiAuthResponse, ApiCurrentUser } from '../types/api'
import type { AuthUser, LoginCredentials } from '../types/auth'

function toAuthUser(user: ApiCurrentUser): AuthUser {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
  }
}

// POST /auth/login: повертає токен доступу (refresh token у базовій частині не використовується)
async function login(credentials: LoginCredentials): Promise<{ accessToken: string }> {
  const response = await httpClient.post<ApiAuthResponse>('/auth/login', credentials)
  return { accessToken: response.accessToken }
}

// GET /auth/me з заголовком Authorization: Bearer <accessToken>
async function getCurrentUser(signal?: AbortSignal): Promise<AuthUser> {
  const user = await httpClient.get<ApiCurrentUser>('/auth/me', { signal, auth: true })
  return toAuthUser(user)
}

export const authRepository = { login, getCurrentUser }
