'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export interface LoginState {
  error: string | null
}

export async function loginAction(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = String(formData.get('email') ?? '').trim()
  const password = String(formData.get('password') ?? '')

  if (!email || !password) {
    return { error: 'Email dan password wajib diisi.' }
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error || !data.user) {
    return { error: 'Email atau password salah. Silakan coba lagi.' }
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('active')
    .eq('id', data.user.id)
    .single()

  if (profileError || !profile) {
    await supabase.auth.signOut({ scope: 'local' })
    return { error: 'Profil akun tidak ditemukan. Hubungi admin.' }
  }

  if (!profile.active) {
    await supabase.auth.signOut({ scope: 'local' })
    return { error: 'Akun Anda sedang dinonaktifkan. Hubungi admin.' }
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}
