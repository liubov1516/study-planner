import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useNavigate, useSearchParams } from 'react-router'
import { HttpError } from '../api/httpClient'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { loginSchema } from '../schemas/authSchema'
import type { LoginFormData } from '../schemas/authSchema'
import { getErrorMessage } from '../utils/errors'
import { getSafeRedirect } from '../utils/redirect'
import './LoginPage.scss'

function LoginPage() {
  const { login } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [serverError, setServerError] = useState('')

  // React Hook Form керує полями, а Zod (через resolver) перевіряє їх за схемою
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  })

  async function onSubmit(data: LoginFormData) {
    setServerError('')
    try {
      await login(data)
      showToast('success', 'Ви успішно увійшли.')
      // Повертаємо користувача туди, куди він хотів потрапити
      navigate(getSafeRedirect(searchParams.get('from')), { replace: true })
    } catch (error) {
      setServerError(
        error instanceof HttpError && error.status === 400
          ? 'Невірне ім’я користувача або пароль.'
          : getErrorMessage(error),
      )
    }
  }

  return (
    <section className="login-page">
      <h2 className="login-page__title">Вхід</h2>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="login-page__field">
          <label className="login-page__label" htmlFor="login-username">
            Username
          </label>
          <input
            id="login-username"
            className={
              errors.username ? 'login-page__input login-page__input--invalid' : 'login-page__input'
            }
            type="text"
            autoComplete="username"
            aria-invalid={errors.username !== undefined}
            aria-describedby={errors.username ? 'login-username-error' : undefined}
            {...register('username')}
          />
          {errors.username && (
            <p id="login-username-error" className="login-page__error" role="alert">
              {errors.username.message}
            </p>
          )}
        </div>

        <div className="login-page__field">
          <label className="login-page__label" htmlFor="login-password">
            Password
          </label>
          <input
            id="login-password"
            className={
              errors.password ? 'login-page__input login-page__input--invalid' : 'login-page__input'
            }
            type="password"
            autoComplete="current-password"
            aria-invalid={errors.password !== undefined}
            aria-describedby={errors.password ? 'login-password-error' : undefined}
            {...register('password')}
          />
          {errors.password && (
            <p id="login-password-error" className="login-page__error" role="alert">
              {errors.password.message}
            </p>
          )}
        </div>

        {serverError && (
          <p className="login-page__server-error" role="alert">
            {serverError}
          </p>
        )}

        <button className="login-page__submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Вхід...' : 'Увійти'}
        </button>
      </form>

      <p className="login-page__hint">Тестовий акаунт DummyJSON: emilys / emilyspass</p>
    </section>
  )
}

export default LoginPage
