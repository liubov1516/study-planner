import { z } from 'zod'

// Мінімальна схема форми входу. Довжина пароля тут лише навчальна перевірка форми
export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Вкажіть ім’я користувача'),
  password: z
    .string()
    .min(1, 'Вкажіть пароль')
    .min(6, 'Пароль має містити щонайменше 6 символів'),
})

export type LoginFormData = z.infer<typeof loginSchema>
