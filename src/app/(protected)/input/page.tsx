import { ProductionForm } from '@/components/production-form'
import { requireProfile } from '@/lib/auth'
import { getTodayWIB } from '@/lib/format'
import { createClient } from '@/lib/supabase/server'
import type { Machine, Product, Shift } from '@/lib/types'

export default async function InputPage() {
  await requireProfile()
  const supabase = await createClient()

  const [productsRes, machinesRes, shiftsRes] = await Promise.all([
    supabase
      .from('products')
      .select('id, code, name, unit, active, created_at, updated_at')
      .eq('active', true)
      .order('name', { ascending: true }),
    supabase
      .from('machines')
      .select('id, code, name, active, created_at, updated_at')
      .eq('active', true)
      .order('name', { ascending: true }),
    supabase
      .from('shifts')
      .select('id, name, start_time, end_time, active, created_at, updated_at')
      .eq('active', true)
      .order('start_time', { ascending: true }),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Input Produksi
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Pilih produk, mesin/line, dan shift dari data master lalu simpan hasil produksi.
        </p>
      </div>

      <ProductionForm
        mode="create"
        defaultDate={getTodayWIB()}
        products={(productsRes.data ?? []) as Product[]}
        machines={(machinesRes.data ?? []) as Machine[]}
        shifts={(shiftsRes.data ?? []) as Shift[]}
      />
    </div>
  )
}
