// import { Link } from 'react-router-dom'
// import { ROUTES } from '@/utils/constants'

// export default function LoginPage() {
//   return (
//     <div>
//       <h2 className="text-xl font-semibold">Sign in</h2>
//       <p className="mt-2 text-sm text-slate-500">
//         The real form (React Hook Form + Zod) arrives on Day 4.
//       </p>
//       <Link
//         to={ROUTES.DASHBOARD}
//         className="mt-6 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
//       >
//         Continue to dashboard (temporary)
//       </Link>
//     </div>
//   )
// }

// import { useNavigate } from 'react-router-dom'
// import { Button, Input } from '@/components/ui'
// import useDocumentTitle from '@/hooks/useDocumentTitle'
// import { ROUTES } from '@/utils/constants'

// /** Static UI only. Day 4 adds React Hook Form + Zod + real auth. */
// export default function LoginPage() {
//   const navigate = useNavigate()
//   useDocumentTitle('Sign in')

//   return (
//     <div className="space-y-5">
//       <div>
//         <h2 className="text-xl font-semibold text-slate-900">Sign in</h2>
//         <p className="mt-1 text-sm text-slate-500">Welcome back. Enter your details to continue.</p>
//       </div>
//       <Input label="Email" type="email" placeholder="you@company.com" />
//       <Input label="Password" type="password" placeholder="••••••••" />
//       <Button className="w-full" onClick={() => navigate(ROUTES.DASHBOARD)}>
//         Sign in (temporary)
//       </Button>
//     </div>
//   )
// }

import LoginForm from '@/features/auth/LoginForm'
import useDocumentTitle from '@/hooks/useDocumentTitle'

export default function LoginPage() {
  useDocumentTitle('Sign in')

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-slate-900">Sign in</h2>
        <p className="mt-1 text-sm text-slate-500">
          Welcome back. Enter your details to continue.
        </p>
      </div>
      <LoginForm />
    </div>
  )
}