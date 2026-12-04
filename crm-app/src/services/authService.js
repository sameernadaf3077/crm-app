import apiClient from './apiClient'

/**
 * @typedef {Object} AuthUser
 * @property {string} id
 * @property {string} name
 * @property {string} email
 * @property {'admin'|'manager'|'sales'} role
 */

export const authService = {
  /**
   * Only email and password are sent. UI-only fields like `remember` stay on the client.
   * @param {{ email: string, password: string }} credentials
   * @returns {Promise<{ user: AuthUser, token: string }>}
   */
  async login({ email, password }) {
    const { data } = await apiClient.post('/auth/login', { email, password })
    return data.data
  },
}