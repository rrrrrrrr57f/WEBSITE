import { redirect } from 'next/navigation'
import { BarChart3 } from 'lucide-react'
import { getCurrentProfile } from '@/lib/auth'
import { LoginForm } from './login-form'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const profile = await getCurrentProfile()
  if (profile && profile.active) {
    redirect('/dashboard')
  }

  const params = await searchParams
  const initialError =
    params.error === 'inactive'
      ? 'Akun Anda sedang dinonaktifkan. Hubungi admin.'
      : null

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-sm">
            <BarChart3 className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard Data Produksi
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Masuk menggunakan akun yang dibuat oleh admin.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <LoginForm initialError={initialError} />
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          Belum punya akun? Hubungi admin produksi untuk pembuatan akun.
        </p>
      </div>
    </main>
  )
}
