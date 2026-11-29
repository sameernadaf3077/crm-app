import axios from 'axios'

/**
 * Single configured Axios instance. Every service function uses this.
 * Day 3: we attach a mock adapter here so requests resolve from localStorage.
 * Later with a real backend: only baseURL and interceptors change.
 */
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

// Request interceptor: the place to attach auth tokens (Day 4)
apiClient.interceptors.request.use((config) => config)

// Response interceptor: normalize errors once so UI code handles one shape
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message || error.message || 'Something went wrong'
    return Promise.reject(new Error(message))
  },
)

export default apiClient