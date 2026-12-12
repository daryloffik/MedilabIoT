// Pure rules, checked by src/lib/__tests__/rules.test.ts

export const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())

export const isValidLogin = (email: string, password: string) =>
  isValidEmail(email) && password.length >= 8

/** Only same-app paths: blocks "//evil.com", "/\evil.com" and absolute URLs. */
export const safeRedirect = (path: unknown) =>
  typeof path === 'string' && /^\/(?![/\\])/.test(path) ? path : '/'

/** "Claire Moreau, 61 ans" -> { name, age }, or null. */
export function parseNameAge(input: string) {
  const match = /^\s*([^,]*[^,\s])\s*,\s*(\d{1,3})(?:\s*ans)?\s*$/i.exec(input)
  if (!match) return null
  const age = Number(match[2])
  return age > 0 && age <= 130 ? { name: match[1]!, age } : null
}

export const bmi = (kg: number, metres: number) => kg / (metres * metres)

export const fr = (value: number, digits = 1) => value.toFixed(digits).replace('.', ',')
