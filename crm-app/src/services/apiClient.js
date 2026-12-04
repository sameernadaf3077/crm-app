import axios from 'axios'
import mockAdapter from '@/services/mock/mockAdapter'
const USE_MOCK = import.meta.env.VITE_USE_MOCK_API !== 'false'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
  ...(USE_MOCK && { adapter: mockAdapter }),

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

  (error) => {
    // Keep cancellations recognisable so TanStack Query can ignore them
    if (axios.isCancel(error)) return Promise.reject(error)

    const normalized = new Error(
      error.response?.data?.message || error.message || 'Something went wrong',
    )
    normalized.status = error.response?.status
    normalized.errors = error.response?.data?.errors
    return Promise.reject(normalized)
  }
)

export default apiClient