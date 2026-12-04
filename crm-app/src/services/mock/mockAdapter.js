import { AxiosError } from 'axios'
import { getMockSettings } from './mockConfig'
import { handleRequest, MockHttpError } from './mockServer'

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** Deep copy so callers can never mutate the in-memory database by accident. */
const clone = (value) => JSON.parse(JSON.stringify(value))

/** Axios serialises request bodies to a JSON string before calling the adapter. */
function parseBody(data) {
  if (typeof data === 'string' && data) {
    try {
      return JSON.parse(data)
    } catch {
      return {}
    }
  }
  return data ?? {}
}

/**
 * Custom Axios adapter: instead of making a network request, it simulates latency and
 * random failures, then asks mockServer to answer. Everything above (interceptors,
 * services, React Query) cannot tell the difference from a real backend.
 */
export default async function mockAdapter(config) {
  const { delayMs, errorRate } = getMockSettings()
  await sleep(delayMs * (0.7 + Math.random() * 0.6)) // +/-30% jitter feels more real

  const buildResponse = (status, data) => ({
    data,
    status,
    statusText: String(status),
    headers: {},
    config,
    request: {},
  })

  try {
    const isAuthRoute = String(config.url).startsWith('/auth')
    if (!isAuthRoute && Math.random() < errorRate) {
      throw new MockHttpError(500, 'Simulated server error. Please try again.')
    }

    const result = handleRequest({
      method: config.method,
      url: config.url,
      params: config.params,
      data: parseBody(config.data),
      headers: config.headers,
    })
    return buildResponse(result.status, clone(result.body))
  } catch (error) {
    const isHttpError = error instanceof MockHttpError
    if (!isHttpError) console.error('[mock-api] Unexpected handler error', error)

    const status = isHttpError ? error.status : 500
    const body = {
      message: isHttpError ? error.message : 'Unexpected mock server error',
      ...(error.errors && { errors: error.errors }),
    }
    throw new AxiosError(
      body.message,
      status >= 500 ? AxiosError.ERR_BAD_RESPONSE : AxiosError.ERR_BAD_REQUEST,
      config,
      {},
      buildResponse(status, body),
    )
  }
}