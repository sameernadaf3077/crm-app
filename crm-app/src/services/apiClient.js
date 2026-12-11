import axios from 'axios'

const USE_MOCK = import.meta.env.VITE_USE_MOCK_API !== 'false'

/**
 * Auth wiring is injected from app/setupAuth.js. apiClient never imports the Redux store,
 * which avoids a circular dependency (store -> slices -> services -> apiClient -> store).
 */
let getToken = () => null
let onUnauthorized = () => {}

/** @param {{ getToken?: () => string|null, onUnauthorized?: () => void }} handlers */
export function configureApiAuth(handlers) {
  getToken = handlers.getToken ?? getToken
  onUnauthorized = handlers.onUnauthorized ?? onUnauthorized
}

/**
 * The mock backend (database, seed data, routes) is a separate chunk that downloads on the
 * FIRST request, not with the main bundle. In a build with VITE_USE_MOCK_API=false the
 * `if (USE_MOCK)` below is dead code, so the whole mock chunk is dropped from the output.
 */
async function lazyMockAdapter(config) {
  const { default: mockAdapter } = await import('@/services/mock/mockAdapter')
  return mockAdapter(config)
}

const clientConfig = {
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
}
if (USE_MOCK) clientConfig.adapter = lazyMockAdapter

const apiClient = axios.create(clientConfig)

// Request interceptor: attach the token to every request
apiClient.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Response interceptor: normalise errors, and log out centrally on 401
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isCancel(error)) return Promise.reject(error)

    const status = error.response?.status
    // A 401 from the login endpoint just means "wrong password", not "session expired"
    const isLoginRequest = error.config?.url === '/auth/login'
    if (status === 401 && !isLoginRequest) onUnauthorized()

    const normalized = new Error(
      error.response?.data?.message || error.message || 'Something went wrong',
    )
    normalized.status = status
    normalized.errors = error.response?.data?.errors
    return Promise.reject(normalized)
  },
)

export default apiClient