import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { ProductionForm } from '@/components/production-form'
import { requireProfile } from '@/lib/auth'
import { getTodayWIB } from '@/lib/format'
import { createClient } from '@/lib/supabase/server'
import type { Machine, Product, Shift } from '@/lib/types'

export default async function EditProductionPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const profile = await requireProfile()
  const supabase = await createClient()

  const { data: record } = await supabase
    .from('production_records')
    .select(
      'id, production_date, shift_id, machine_id, product_id, target, good_qty, reject_qty, downtime_minutes, notes, created_by'
    )
    .eq('id', id)
    .single()

  if (!record) {
    notFound()
  }

  if (profile.role !== 'admin' && record.created_by !== profile.id) {
    redirect('/data')
  }

  const [productsRes, machinesRes, shiftsRes] = await Promise.all([
    supabase
      .from('products')
      .select('id, code, name, unit, active, created_at, updated_at')
      .or(`active.eq.true,id.eq.${record.product_id}`)
      .order('name', { ascending: true }),
    supabase
      .from('machines')
      .select('id, code, name, active, created_at, updated_at')
      .or(`active.eq.true,id.eq.${record.machine_id}`)
      .order('name', { ascending: true }),
    supabase
      .from('shifts')
      .select('id, name, start_time, end_time, active, created_at, updated_at')
      .or(`active.eq.true,id.eq.${record.shift_id}`)
      .order('start_time', { ascending: true }),
  ])

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/data"
          className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Data Produksi</span>
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Edit Data Produksi
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Perbarui angka atau detail entri produksi lalu simpan perubahan.
        </p>
      </div>

      <ProductionForm
        mode="edit"
        recordId={record.id}
        defaultDate={getTodayWIB()}
        products={(productsRes.data ?? []) as Product[]}
        machines={(machinesRes.data ?? []) as Machine[]}
        shifts={(shiftsRes.data ?? []) as Shift[]}
        initialValues={{
          production_date: record.production_date,
          shift_id: record.shift_id,
          machine_id: record.machine_id,
          product_id: record.product_id,
          target: Number(record.target),
          good_qty: Number(record.good_qty),
          reject_qty: Number(record.reject_qty),
          downtime_minutes: Number(record.downtime_minutes),
          notes: record.notes,
        }}
      />
    </div>
  )
}
