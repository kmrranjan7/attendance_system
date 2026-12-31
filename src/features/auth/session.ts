import { z } from 'zod'

const tokens = z.object({ access_token: z.string().min(1), refresh_token: z.string().min(1) })
const profile = z.object({ full_name: z.string(), role: z.literal('SUPER_ADMIN') })
export type Profile = z.infer<typeof profile>
type Tokens = z.infer<typeof tokens>
const key = 'attendance.auth'
const base = import.meta.env.VITE_API_BASE_URL || '/api/v1'

export class AuthError extends Error {}

async function request(path: string, token?: string, body?: object) {
  const response = await fetch(base + '/auth/' + path, {
    method: path === 'me' ? 'GET' : 'POST',
    headers: token ? { Authorization: 'Bearer ' + token } : { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
    cache: 'no-store',
  })
  if (response.status === 401 || response.status === 422) {
    throw new AuthError(path === 'login' ? 'Invalid email or password.' : 'Session expired. Please sign in again.')
  }
  if (!response.ok) throw new Error('Authentication service unavailable')
  return response
}

export function savedSession(): Tokens | null {
  try {
    const value = sessionStorage.getItem(key)
    if (!value) return null
    const pair = tokens.parse(JSON.parse(value))
    refreshDelay(pair)
    return pair
  } catch {
    return null
  }
}

export function clearSession() {
  sessionStorage.removeItem(key)
}

function save(value: unknown) {
  const pair = tokens.parse(value)
  refreshDelay(pair)
  sessionStorage.setItem(key, JSON.stringify(pair))
  return pair
}

export function refreshDelay(pair: Tokens) {
  const payload = pair.access_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
  // The server verifies the token. Its expiry only schedules renewal here.
  const expiry = z.number().parse(JSON.parse(atob(payload)).exp)
  const remaining = expiry * 1000 - Date.now()
  return remaining > 60000 ? remaining - 60000 : Math.max(1000, remaining)
}

let renewing: Promise<Tokens> | undefined

function refresh(pair: Tokens) {
  if (!renewing) {
    renewing = request('refresh', pair.refresh_token)
      .then(response => response.json())
      .then(value => {
        if (savedSession()?.refresh_token !== pair.refresh_token) throw new AuthError('Session changed.')
        return save(value)
      })
      .finally(() => { renewing = undefined })
  }
  return renewing
}

async function authorized(path: 'me' | 'logout') {
  let pair = savedSession()
  if (!pair) throw new AuthError('Please sign in again.')
  if (renewing) pair = await renewing
  try {
    return await request(path, pair.access_token)
  } catch (error) {
    if (!(error instanceof AuthError)) throw error
    const current = savedSession()
    if (!current) throw error
    const next = current.access_token === pair.access_token ? await refresh(pair) : current
    return request(path, next.access_token)
  }
}

export async function loadProfile() {
  return profile.parse(await (await authorized('me')).json())
}

export async function login(email: string, password: string) {
  save(await (await request('login', undefined, { email: email.trim(), password })).json())
  return loadProfile()
}

export async function renewSession() {
  const pair = savedSession()
  if (!pair) throw new AuthError('Session expired.')
  await refresh(pair)
  return loadProfile()
}

export async function logout() {
  try {
    await authorized('logout')
  } finally {
    clearSession()
  }
}
