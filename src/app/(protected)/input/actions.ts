'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { requireProfile } from '@/lib/auth'
import { translateDbError } from '@/lib/format'
import { createClient } from '@/lib/supabase/server'
import type { ActionResult } from '@/lib/types'

const productionSchema = z.object({
  production_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Tanggal produksi tidak valid.'),
  shift_id: z.string().uuid('Pilih shift terlebih dahulu.'),
  machine_id: z.string().uuid('Pilih mesin/line terlebih dahulu.'),
  product_id: z.string().uuid('Pilih produk terlebih dahulu.'),
  target: z.coerce
    .number()
    .finite('Target harus berupa angka.')
    .min(0, 'Target tidak boleh negatif.'),
  good_qty: z.coerce
    .number()
    .finite('Hasil bagus harus berupa angka.')
    .min(0, 'Hasil bagus tidak boleh negatif.'),
  reject_qty: z.coerce
    .number()
    .finite('Reject harus berupa angka.')
    .min(0, 'Reject tidak boleh negatif.'),
  downtime_minutes: z.coerce
    .number()
    .int('Downtime harus berupa bilangan bulat (menit).')
    .min(0, 'Downtime tidak boleh negatif.'),
  notes: z.string().trim().max(500, 'Catatan maksimal 500 karakter.').optional(),
})

function revalidateProduction() {
  revalidatePath('/input')
  revalidatePath('/data')
  revalidatePath('/dashboard')
  revalidatePath('/master')
}

export async function createProductionAction(
  formData: FormData
): Promise<ActionResult> {
  const profile = await requireProfile()

  const parsed = productionSchema.safeParse({
    production_date: String(formData.get('production_date') ?? ''),
    shift_id: String(formData.get('shift_id') ?? ''),
    machine_id: String(formData.get('machine_id') ?? ''),
    product_id: String(formData.get('product_id') ?? ''),
    target: formData.get('target') === '' ? 0 : formData.get('target'),
    good_qty: formData.get('good_qty') === '' ? 0 : formData.get('good_qty'),
    reject_qty: formData.get('reject_qty') === '' ? 0 : formData.get('reject_qty'),
    downtime_minutes:
      formData.get('downtime_minutes') === '' ? 0 : formData.get('downtime_minutes'),
    notes: String(formData.get('notes') ?? ''),
  })

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? 'Data produksi tidak valid.',
    }
  }

  const supabase = await createClient()
  const { error } = await supabase.from('production_records').insert({
    ...parsed.data,
    notes: parsed.data.notes || null,
    created_by: profile.id,
  })

  if (error) {
    return { ok: false, message: translateDbError(error) }
  }

  revalidateProduction()
  return { ok: true, message: 'Data produksi berhasil disimpan.' }
}

export async function updateProductionAction(
  id: string,
  formData: FormData
): Promise<ActionResult> {
  await requireProfile()
  if (!z.string().uuid().safeParse(id).success) {
    return { ok: false, message: 'ID data produksi tidak valid.' }
  }

  const parsed = productionSchema.safeParse({
    production_date: String(formData.get('production_date') ?? ''),
    shift_id: String(formData.get('shift_id') ?? ''),
    machine_id: String(formData.get('machine_id') ?? ''),
    product_id: String(formData.get('product_id') ?? ''),
    target: formData.get('target') === '' ? 0 : formData.get('target'),
    good_qty: formData.get('good_qty') === '' ? 0 : formData.get('good_qty'),
    reject_qty: formData.get('reject_qty') === '' ? 0 : formData.get('reject_qty'),
    downtime_minutes:
      formData.get('downtime_minutes') === '' ? 0 : formData.get('downtime_minutes'),
    notes: String(formData.get('notes') ?? ''),
  })

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? 'Data produksi tidak valid.',
    }
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('production_records')
    .update({
      ...parsed.data,
      notes: parsed.data.notes || null,
    })
    .eq('id', id)
    .select('id')

  if (error) {
    return { ok: false, message: translateDbError(error) }
  }

  if (!data || data.length === 0) {
    return {
      ok: false,
      message: 'Data tidak ditemukan atau Anda tidak berhak mengubah data ini.',
    }
  }

  revalidateProduction()
  return { ok: true, message: 'Data produksi berhasil diperbarui.' }
}

export async function deleteProductionAction(id: string): Promise<ActionResult> {
  await requireProfile()
  if (!z.string().uuid().safeParse(id).success) {
    return { ok: false, message: 'ID data produksi tidak valid.' }
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('production_records')
    .delete()
    .eq('id', id)
    .select('id')

  if (error) {
    return { ok: false, message: translateDbError(error) }
  }

  if (!data || data.length === 0) {
    return {
      ok: false,
      message: 'Data tidak ditemukan atau Anda tidak berhak menghapus data ini.',
    }
  }

  revalidateProduction()
  return { ok: true, message: 'Data produksi berhasil dihapus.' }
}
