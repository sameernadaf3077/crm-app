/**
 * Thrown by mock route handlers. The adapter converts it into an HTTP-style error response.
 * Lives in its own file so mockServer.js and authRoutes.js can both import it without a cycle.
 */
export class MockHttpError extends Error {
  constructor(status, message, errors) {
    super(message)
    this.name = 'MockHttpError'
    this.status = status
    this.errors = errors
  }
}