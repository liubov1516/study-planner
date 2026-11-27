# Study Planner

Лабораторні роботи №8-№11: React, State/Effects, REST API (DummyJSON), React Router 8, форми та автентифікація.
Стек: React 19, TypeScript, Vite, React Router 8 (Data Mode), React Hook Form, Zod, SCSS + BEM, ESLint.

## Структура

```
src/
  api/            httpClient.ts: fetch, VITE\_API\_URL, Authorization: Bearer, AbortSignal
  auth/           sessionStore.ts: сесія поза React (потрібна loader-ам)
  repositories/   taskRepository.ts, authRepository.ts, taskMapper.ts
  routes/         router.tsx (createBrowserRouter), loaders.ts (requireUser, redirectIfAuthenticated)
  layouts/        AppLayout.tsx: Header + навігація + <Outlet /> + Toast
  pages/          TasksPage, TaskDetailsPage, LoginPage, ProfilePage, NotFoundPage
  components/     TaskFormDialog, TaskList, TaskItem, TaskDetails, TaskFilters, Pagination,
                  AppNavigation, Header, ConfirmDialog, StatusMessage, Toast, ToastHost (+ .scss)
  context/        AuthContext/AuthProvider, ToastContext/ToastProvider
  hooks/          useAuth, useLogout, useRequireAuth, useTasks, useTaskDetails, useTaskMutations,
                  useTaskListParams (query params), useDebouncedValue, useToast, useDocumentTitle
  schemas/        authSchema.ts, taskSchema.ts (Zod)
  types/          task.ts, auth.ts, api.ts, toast.ts
  utils/          errors.ts, redirect.ts, storage.ts, guards.ts
```

## Маршрутизація (непарний: Data Mode)

`createBrowserRouter` + `RouterProvider` (з `react-router/dom`), файл `src/routes/router.tsx`.

|Маршрут|Сторінка|Доступ|
|-|-|-|
|`/`|redirect на `/tasks`|усі|
|`/tasks`|список (query params: `status`, `priority`, `page`)|усі, дії create/edit/delete лише для авторизованих|
|`/tasks/:taskId`|деталі (route param `taskId`)|усі|
|`/login`|форма входу (React Hook Form + Zod)|гості (авторизованих перенаправляє на `/tasks`)|
|`/profile`|профіль, Logout|лише авторизовані: `loader: requireUser`|
|`\*`|NotFound (404)|усі|

Layout (`AppLayout`) є батьківським route, сторінки рендеряться в `<Outlet />`.

**Protected route.** Loader `requireUser` (`routes/loaders.ts`) перевіряє сесію у `sessionStore` і виконує
`throw redirect('/login?from=...')`. Loader працює до рендеру і не може використовувати hooks та Context,
тому сесія зберігається у `sessionStore` (поза React), а `AuthContext` підписується на нього через `useSyncExternalStore`.
Після входу користувач повертається на сторінку з `?from=` (адреса перевіряється в `getSafeRedirect`).

## Автентифікація та авторизація

* `POST /auth/login` → `accessToken`, далі `GET /auth/me` із заголовком `Authorization: Bearer <token>`.
* Заголовок Authorization формується лише в `api/httpClient.ts` (опція `auth: true`), токен постачає `main.tsx`.
* `AuthContext`: `user`, `accessToken`, `isAuthenticated`, `login`, `logout`.
* Create/edit/delete: перевірка в UI (`useRequireAuth`: гість потрапляє на `/login`) і в repository
(`assertAuthenticated` + Bearer-токен у запитах), тобто не лише приховуванням кнопок.
* Сесія відновлюється після перезавантаження (токен у localStorage перевіряється через `/auth/me`).
Зберігання токена в localStorage вразливе до XSS: для навчальної роботи це прийнятно.

## Форми

`TaskFormDialog` (нативний `<dialog>`, модальний режим: фокус всередині, Escape закриває) працює в режимах
`create` і `edit` через props. Валідація: React Hook Form + Zod (`schemas/taskSchema.ts`, `schemas/authSchema.ts`).

## Навчальне API

DummyJSON не зберігає зміни POST/PATCH/DELETE, тому `taskRepository` тримає їх у пам'яті сеансу.
Автор (`createdBy`) і дата створення (`createdAt`) є client-owned metadata (`types/task.ts`)

