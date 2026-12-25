'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { requireAdmin } from '@/lib/auth'
import { translateDbError } from '@/lib/format'
import { createClient } from '@/lib/supabase/server'
import type { ActionResult } from '@/lib/types'

const productSchema = z.object({
  id: z.string().uuid().optional().or(z.literal('')),
  code: z.string().trim().min(1, 'Kode produk wajib diisi.').max(40),
  name: z.string().trim().min(1, 'Nama produk wajib diisi.').max(120),
  unit: z.string().trim().min(1, 'Satuan wajib diisi.').max(30),
})

const machineSchema = z.object({
  id: z.string().uuid().optional().or(z.literal('')),
  code: z.string().trim().min(1, 'Kode mesin/line wajib diisi.').max(40),
  name: z.string().trim().min(1, 'Nama mesin/line wajib diisi.').max(120),
})

const shiftSchema = z.object({
  id: z.string().uuid().optional().or(z.literal('')),
  name: z.string().trim().min(1, 'Nama shift wajib diisi.').max(80),
  start_time: z
    .string()
    .trim()
    .regex(/^\d{2}:\d{2}(:\d{2})?$/, 'Format jam mulai tidak valid.'),
  end_time: z
    .string()
    .trim()
    .regex(/^\d{2}:\d{2}(:\d{2})?$/, 'Format jam selesai tidak valid.'),
})

const MASTER_TABLES = {
  products: 'products',
  machines: 'machines',
  shifts: 'shifts',
} as const

type MasterTableKey = keyof typeof MASTER_TABLES

function revalidateMasterRelated() {
  revalidatePath('/master')
  revalidatePath('/input')
  revalidatePath('/data')
  revalidatePath('/dashboard')
}

export async function saveProductAction(formData: FormData): Promise<ActionResult> {
  await requireAdmin()
  const parsed = productSchema.safeParse({
    id: String(formData.get('id') ?? ''),
    code: String(formData.get('code') ?? ''),
    name: String(formData.get('name') ?? ''),
    unit: String(formData.get('unit') ?? ''),
  })

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? 'Input produk tidak valid.',
    }
  }

  const supabase = await createClient()
  const { id, code, name, unit } = parsed.data

  const { error } = id
    ? await supabase
        .from('products')
        .update({ code, name, unit })
        .eq('id', id)
    : await supabase.from('products').insert({ code, name, unit, active: true })

  if (error) {
    return { ok: false, message: translateDbError(error) }
  }

  revalidateMasterRelated()
  return {
    ok: true,
    message: id ? 'Produk berhasil diperbarui.' : 'Produk baru berhasil ditambahkan.',
  }
}

export async function saveMachineAction(formData: FormData): Promise<ActionResult> {
  await requireAdmin()
  const parsed = machineSchema.safeParse({
    id: String(formData.get('id') ?? ''),
    code: String(formData.get('code') ?? ''),
    name: String(formData.get('name') ?? ''),
  })

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? 'Input mesin/line tidak valid.',
    }
  }

  const supabase = await createClient()
  const { id, code, name } = parsed.data

  const { error } = id
    ? await supabase.from('machines').update({ code, name }).eq('id', id)
    : await supabase.from('machines').insert({ code, name, active: true })

  if (error) {
    return { ok: false, message: translateDbError(error) }
  }

  revalidateMasterRelated()
  return {
    ok: true,
    message: id
      ? 'Mesin/line berhasil diperbarui.'
      : 'Mesin/line baru berhasil ditambahkan.',
  }
}

export async function saveShiftAction(formData: FormData): Promise<ActionResult> {
  await requireAdmin()
  const parsed = shiftSchema.safeParse({
    id: String(formData.get('id') ?? ''),
    name: String(formData.get('name') ?? ''),
    start_time: String(formData.get('start_time') ?? ''),
    end_time: String(formData.get('end_time') ?? ''),
  })

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? 'Input shift tidak valid.',
    }
  }

  const supabase = await createClient()
  const { id, name, start_time, end_time } = parsed.data

  const { error } = id
    ? await supabase
        .from('shifts')
        .update({ name, start_time, end_time })
        .eq('id', id)
    : await supabase
        .from('shifts')
        .insert({ name, start_time, end_time, active: true })

  if (error) {
    return { ok: false, message: translateDbError(error) }
  }

  revalidateMasterRelated()
  return {
    ok: true,
    message: id ? 'Shift berhasil diperbarui.' : 'Shift baru berhasil ditambahkan.',
  }
}

export async function toggleMasterActiveAction(
  table: MasterTableKey,
  id: string,
  nextActive: boolean
): Promise<ActionResult> {
  await requireAdmin()
  if (!MASTER_TABLES[table] || !z.string().uuid().safeParse(id).success) {
    return { ok: false, message: 'Permintaan tidak valid.' }
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from(MASTER_TABLES[table])
    .update({ active: nextActive })
    .eq('id', id)

  if (error) {
    return { ok: false, message: translateDbError(error) }
  }

  revalidateMasterRelated()
  return {
    ok: true,
    message: nextActive ? 'Data berhasil diaktifkan.' : 'Data berhasil dinonaktifkan.',
  }
}

export async function deleteMasterItemAction(
  table: MasterTableKey,
  id: string
): Promise<ActionResult> {
  await requireAdmin()
  if (!MASTER_TABLES[table] || !z.string().uuid().safeParse(id).success) {
    return { ok: false, message: 'Permintaan tidak valid.' }
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from(MASTER_TABLES[table])
    .delete()
    .eq('id', id)

  if (error) {
    return { ok: false, message: translateDbError(error) }
  }

  revalidateMasterRelated()
  return { ok: true, message: 'Data berhasil dihapus.' }
}
