import { requireAdmin } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import type { Machine, Product, Shift } from '@/lib/types'
import { MasterClient } from './master-client'

export default async function MasterPage() {
  await requireAdmin()
  const supabase = await createClient()

  const [productsRes, machinesRes, shiftsRes, refsRes] = await Promise.all([
    supabase
      .from('products')
      .select('id, code, name, unit, active, created_at, updated_at')
      .order('code', { ascending: true }),
    supabase
      .from('machines')
      .select('id, code, name, active, created_at, updated_at')
      .order('code', { ascending: true }),
    supabase
      .from('shifts')
      .select('id, name, start_time, end_time, active, created_at, updated_at')
      .order('start_time', { ascending: true }),
    supabase
      .from('production_records')
      .select('product_id, machine_id, shift_id'),
  ])

  const usedProducts = new Set<string>()
  const usedMachines = new Set<string>()
  const usedShifts = new Set<string>()

  for (const row of refsRes.data ?? []) {
    usedProducts.add(row.product_id)
    usedMachines.add(row.machine_id)
    usedShifts.add(row.shift_id)
  }

  const products: Product[] = (productsRes.data ?? []).map((p) => ({
    ...p,
    used: usedProducts.has(p.id),
  }))

  const machines: Machine[] = (machinesRes.data ?? []).map((m) => ({
    ...m,
    used: usedMachines.has(m.id),
  }))

  const shifts: Shift[] = (shiftsRes.data ?? []).map((s) => ({
    ...s,
    used: usedShifts.has(s.id),
  }))

  return <MasterClient products={products} machines={machines} shifts={shifts} />
}
