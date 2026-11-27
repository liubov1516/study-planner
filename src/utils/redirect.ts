// Адресу для повернення беремо з URL (?from=...), тому перевіряємо її:
// дозволені лише шляхи всередині застосунку, інакше можливий redirect на чужий сайт
export function getSafeRedirect(from: string | null, fallback = '/tasks'): string {
  if (from && from.startsWith('/') && !from.startsWith('//')) {
    return from
  }
  return fallback
}
