import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle } from 'lucide-react'
import { Badge, Button, Input } from '@/components/ui'
// Dev convenience only: delete this import and the demo box when a real backend exists
import { MOCK_USERS } from '@/services/mock/mockUsers'
import { ROLE_LABELS } from '@/utils/constants'
import { loginSchema } from './loginSchema'
import { useLogin } from './useLogin'

const FORM_FIELDS = ['email', 'password']

export default function LoginForm() {
  const [serverError, setServerError] = useState('')
  const loginMutation = useLogin()

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', remember: false },
  })

  const onSubmit = (values) => {
    setServerError('')
    loginMutation.mutate(values, {
      onError: (error) => {
        // Field-level messages from the server (422) go under their inputs
        const fieldErrors = Object.entries(error.errors ?? {}).filter(([field]) =>
          FORM_FIELDS.includes(field),
        )
        fieldErrors.forEach(([field, message]) => setError(field, { type: 'server', message }))
        // Anything else (401 wrong password, 500, ...) becomes a form-level banner
        if (fieldErrors.length === 0) setServerError(error.message)
      },
    })
  }

  const fillDemoAccount = (account) => {
    setValue('email', account.email, { shouldValidate: true })
    setValue('password', account.password, { shouldValidate: true })
  }

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {serverError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700"
          >
            <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            {serverError}
          </div>
        )}

        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register('password')}
        />

        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            className="size-4 rounded border-slate-300 accent-brand-600"
            {...register('remember')}
          />
          Remember me on this device
        </label>

        {/* type="submit" is required: our Button defaults to type="button" */}
        <Button type="submit" className="w-full" isLoading={loginMutation.isPending}>
          Sign in
        </Button>
      </form>

      {import.meta.env.DEV && (
        <div className="mt-6 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3">
          <p className="mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Demo accounts (dev only)
          </p>
          <ul className="space-y-1">
            {MOCK_USERS.map((account) => (
              <li key={account.id}>
                <button
                  type="button"
                  onClick={() => fillDemoAccount(account)}
                  className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs text-slate-700 hover:bg-white"
                >
                  <span>{account.email}</span>
                  <Badge variant="brand">{ROLE_LABELS[account.role]}</Badge>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}