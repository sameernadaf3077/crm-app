import { USER_ROLES } from '@/utils/constants'

/** Fake user table. Passwords are plain text because this never leaves the browser. */
export const MOCK_USERS = [
  {
    id: 'user_1',
    name: 'Alex Morgan',
    email: 'admin@pulsecrm.dev',
    password: 'Admin@123',
    role: USER_ROLES.ADMIN,
  },
  {
    id: 'user_2',
    name: 'Priya Sharma',
    email: 'manager@pulsecrm.dev',
    password: 'Manager@123',
    role: USER_ROLES.MANAGER,
  },
  {
    id: 'user_3',
    name: 'Rohan Mehta',
    email: 'sales@pulsecrm.dev',
    password: 'Sales@123',
    role: USER_ROLES.SALES,
  },
]

/** Whitelist the fields we send to the client. Never return the password. */
export function toPublicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role }
}