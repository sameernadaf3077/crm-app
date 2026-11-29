// function AuthLayout() {
//   return (
//     <div>
//       <h1>Auth Layout</h1>
//     </div>
//   );
// }

// export default AuthLayout;


  import { Outlet } from 'react-router-dom'
  import { APP_NAME } from '@/utils/constants'

 function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-100 px-4">
      <h1 className="mb-6 text-3xl font-bold text-indigo-600">{APP_NAME}</h1>
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">
        <Outlet />
      </div>
    </div>
  )
}


export default AuthLayout;