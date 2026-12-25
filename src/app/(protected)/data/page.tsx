import { requireProfile } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import type { ProductionRecord } from '@/lib/types'
import { DataClient } from './data-client'

export default async function DataPage({
  searchParams,
}: {
  searchParams: Promise<{
    from?: string
    to?: string
    product?: string
    machine?: string
    updated?: string
  }>
}) {
  const profile = await requireProfile()
  const params = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('production_records')
    .select(
      `
      id, production_date, shift_id, machine_id, product_id,
      target, good_qty, reject_qty, downtime_minutes, notes,
      created_by, created_at, updated_at,
      product:products(id, code, name, unit),
      machine:machines(id, code, name),
      shift:shifts(id, name),
      operator:operator_directory(display_name)
    `
    )
    .order('production_date', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(200)

  if (params.from && /^\d{4}-\d{2}-\d{2}$/.test(params.from)) {
    query = query.gte('production_date', params.from)
  }
  if (params.to && /^\d{4}-\d{2}-\d{2}$/.test(params.to)) {
    query = query.lte('production_date', params.to)
  }
  if (params.product) {
    query = query.eq('product_id', params.product)
  }
  if (params.machine) {
    query = query.eq('machine_id', params.machine)
  }

  const [recordsRes, productsRes, machinesRes] = await Promise.all([
    query,
    supabase.from('products').select('id, name, code').order('name'),
    supabase.from('machines').select('id, name, code').order('name'),
  ])

  const normalizedRecords: ProductionRecord[] = (recordsRes.data ?? []).map(
    (row) => {
      const r = row as unknown as Record<string, unknown>
      const unwrap = <T,>(v: T | T[] | null | undefined): T | null =>
        Array.isArray(v) ? (v[0] ?? null) : (v ?? null)
      return {
        ...(r as unknown as ProductionRecord),
        product: unwrap(r.product as ProductionRecord['product']),
        machine: unwrap(r.machine as ProductionRecord['machine']),
        shift: unwrap(r.shift as ProductionRecord['shift']),
        operator: unwrap(r.operator as ProductionRecord['operator']),
      }
    }
  )

  return (
    <DataClient
      records={normalizedRecords}
      products={productsRes.data ?? []}
      machines={machinesRes.data ?? []}
      currentUserId={profile.id}
      isAdmin={profile.role === 'admin'}
      initialFilters={{
        from: params.from ?? '',
        to: params.to ?? '',
        product: params.product ?? '',
        machine: params.machine ?? '',
      }}
      initialFeedback={
        params.updated === '1'
          ? { ok: true, message: 'Data produksi berhasil diperbarui.' }
          : null
      }
    />
  )
}
