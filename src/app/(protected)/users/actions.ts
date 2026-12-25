'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { requireAdmin } from '@/lib/auth'
import { translateDbError } from '@/lib/format'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import type { ActionResult } from '@/lib/types'

const createUserSchema = z.object({
  email: z.string().trim().email('Format email tidak valid.'),
  full_name: z.string().trim().min(1, 'Nama lengkap wajib diisi.').max(120),
  password: z.string().min(6, 'Password minimal 6 karakter.').max(72),
  role: z.enum(['admin', 'user']),
})

const updateUserSchema = z.object({
  id: z.string().uuid('ID user tidak valid.'),
  full_name: z.string().trim().min(1, 'Nama lengkap wajib diisi.').max(120),
  role: z.enum(['admin', 'user']),
  active: z.boolean(),
})

const resetPasswordSchema = z.object({
  id: z.string().uuid('ID user tidak valid.'),
  password: z.string().min(6, 'Password minimal 6 karakter.').max(72),
})

export async function createUserAction(formData: FormData): Promise<ActionResult> {
  await requireAdmin()
  const adminClient = createAdminClient()

  if (!adminClient) {
    return {
      ok: false,
      message:
        'SUPABASE_SECRET_KEY belum diatur di server. Tambahkan secret key Supabase ke environment variable (Vercel / .env.local) untuk membuat user baru dari halaman ini.',
    }
  }

  const parsed = createUserSchema.safeParse({
    email: String(formData.get('email') ?? ''),
    full_name: String(formData.get('full_name') ?? ''),
    password: String(formData.get('password') ?? ''),
    role: String(formData.get('role') ?? 'user'),
  })

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? 'Input user tidak valid.',
    }
  }

  const { email, full_name, password, role } = parsed.data
  const { error } = await adminClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    app_metadata: { role },
    user_metadata: { full_name },
  })

  if (error) {
    return { ok: false, message: error.message }
  }

  revalidatePath('/users')
  return { ok: true, message: `Akun ${email} berhasil dibuat dan langsung aktif.` }
}

export async function updateUserProfileAction(
  formData: FormData
): Promise<ActionResult> {
  const currentAdmin = await requireAdmin()
  const parsed = updateUserSchema.safeParse({
    id: String(formData.get('id') ?? ''),
    full_name: String(formData.get('full_name') ?? ''),
    role: String(formData.get('role') ?? 'user'),
    active: formData.get('active') === 'true',
  })

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? 'Data user tidak valid.',
    }
  }

  const { id, full_name, role, active } = parsed.data

  if (id === currentAdmin.id && (!active || role !== 'admin')) {
    return {
      ok: false,
      message: 'Anda tidak dapat menonaktifkan atau menurunkan role akun Anda sendiri.',
    }
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from('profiles')
    .update({ full_name, role, active })
    .eq('id', id)

  if (error) {
    return { ok: false, message: translateDbError(error) }
  }

  const adminClient = createAdminClient()
  if (adminClient) {
    await adminClient.auth.admin.updateUserById(id, {
      app_metadata: { role },
      user_metadata: { full_name },
    })
  }

  revalidatePath('/users')
  return { ok: true, message: 'Data user berhasil diperbarui.' }
}

export async function resetUserPasswordAction(
  formData: FormData
): Promise<ActionResult> {
  await requireAdmin()
  const adminClient = createAdminClient()

  if (!adminClient) {
    return {
      ok: false,
      message:
        'SUPABASE_SECRET_KEY belum diatur di server sehingga reset password tidak dapat dijalankan.',
    }
  }

  const parsed = resetPasswordSchema.safeParse({
    id: String(formData.get('id') ?? ''),
    password: String(formData.get('password') ?? ''),
  })

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? 'Password tidak valid.',
    }
  }

  const { error } = await adminClient.auth.admin.updateUserById(parsed.data.id, {
    password: parsed.data.password,
  })

  if (error) {
    return { ok: false, message: error.message }
  }

  return { ok: true, message: 'Password user berhasil diperbarui.' }
}
