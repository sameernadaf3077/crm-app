import { MockHttpError } from './mockErrors'
import { MOCK_USERS, toPublicUser } from './mockUsers'

const TOKEN_PREFIX = 'mock.'
const SESSION_MS = (Number(import.meta.env.VITE_MOCK_SESSION_MINUTES) || 480) * 60 * 1000

function createToken(user) {
  const payload = { sub: user.id, exp: Date.now() + SESSION_MS }
  return TOKEN_PREFIX + btoa(JSON.stringify(payload))
}

function unauthorized(message = 'Please sign in to continue') {
  return new MockHttpError(401, message)
}

/** Reads and validates the bearer token. Returns the user or throws 401. */
function getUserFromHeaders(headers) {
  const header = headers?.get?.('Authorization') ?? headers?.Authorization ?? ''
  const token = String(header).replace(/^Bearer\s+/i, '')
  if (!token.startsWith(TOKEN_PREFIX)) throw unauthorized()

  let payload
  try {
    payload = JSON.parse(atob(token.slice(TOKEN_PREFIX.length)))
  } catch {
    throw unauthorized('Invalid session')
  }

  if (!payload?.exp || payload.exp < Date.now()) {
    throw unauthorized('Your session has expired. Please sign in again.')
  }
  const user = MOCK_USERS.find((candidate) => candidate.id === payload.sub)
  if (!user) throw unauthorized('Invalid session')
  return user
}

/** Gate used by mockServer for every non-auth route. */
export function requireAuth(headers) {
  return getUserFromHeaders(headers)
}

function login({ email = '', password = '' } = {}) {
  const errors = {}
  if (!String(email).trim()) errors.email = 'This field is required'
  if (!password) errors.password = 'This field is required'
  if (Object.keys(errors).length > 0) throw new MockHttpError(422, 'Validation failed', errors)

  const user = MOCK_USERS.find(
    (candidate) => candidate.email === String(email).trim().toLowerCase(),
  )
  // Same message for "no such user" and "wrong password": never reveal which emails exist
  if (!user || user.password !== password) throw unauthorized('Invalid email or password')

  return { status: 200, body: { data: { user: toPublicUser(user), token: createToken(user) } } }
}

/** Handles /auth/login (public) and /auth/me (token required). */
export function handleAuthRoute({ verb, action, data, headers }) {
  if (action === 'login' && verb === 'POST') return login(data)
  if (action === 'me' && verb === 'GET') {
    return { status: 200, body: { data: toPublicUser(getUserFromHeaders(headers)) } }
  }
  throw new MockHttpError(404, `Route not found: ${verb} /auth/${action ?? ''}`)
}