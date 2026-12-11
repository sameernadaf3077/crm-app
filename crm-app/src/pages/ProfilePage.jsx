import { Check, LogOut, X } from 'lucide-react'
import PageHeader from '@/components/layout/PageHeader'
import { Avatar, Badge, Button, Card } from '@/components/ui'
import useAuth from '@/features/auth/useAuth'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { PERMISSIONS } from '@/utils/permissions'
import { ROLE_LABELS } from '@/utils/constants'

/** { contact: ['create', 'update', 'delete'], deal: [...], task: [...] } built from the PERMISSIONS map */
const PERMISSION_GROUPS = Object.keys(PERMISSIONS).reduce((groups, key) => {
  const [resource, action] = key.split(':')
  ;(groups[resource] ??= []).push({ key, action })
  return groups
}, {})

export default function ProfilePage() {
  useDocumentTitle('Profile')
  const { user, can, logout } = useAuth()

  return (
    <div className="space-y-6">
      <PageHeader title="Profile" description="Your account and what your role allows." />

      <Card>
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <Avatar name={user?.name} size="lg" className="size-16 text-xl" />
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-semibold text-slate-900">{user?.name}</h2>
            <p className="truncate text-sm text-slate-500">{user?.email}</p>
            <div className="mt-2">
              <Badge variant="brand">{ROLE_LABELS[user?.role] ?? user?.role}</Badge>
            </div>
          </div>
          <Button variant="secondary" leftIcon={LogOut} onClick={logout}>
            Sign out
          </Button>
        </div>
      </Card>

      <Card
        title="Your permissions"
        description="Derived live from the permissions map. Change a rule in one place and this page follows."
      >
        <div className="grid gap-6 sm:grid-cols-3">
          {Object.entries(PERMISSION_GROUPS).map(([resource, actions]) => (
            <div key={resource}>
              <h3 className="mb-2 text-sm font-semibold text-slate-900 capitalize">
                {resource}s
              </h3>
              <ul className="space-y-1.5">
                {actions.map(({ key, action }) => {
                  const allowed = can(key)
                  return (
                    <li key={key} className="flex items-center gap-2 text-sm">
                      {allowed ? (
                        <Check size={16} className="text-emerald-600" aria-hidden="true" />
                      ) : (
                        <X size={16} className="text-slate-300" aria-hidden="true" />
                      )}
                      <span className={allowed ? 'text-slate-700' : 'text-slate-400'}>
                        <span className="capitalize">{action}</span>
                        <span className="sr-only">{allowed ? ': allowed' : ': not allowed'}</span>
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}