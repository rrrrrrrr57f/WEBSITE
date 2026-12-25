import Link from 'next/link'
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Clock,
  Info,
  Plus,
  Target,
  XCircle,
} from 'lucide-react'
import { requireProfile } from '@/lib/auth'
import {
  addDays,
  formatDateID,
  formatNumber,
  formatPercent,
  formatShortDateID,
  getMonthStart,
  getTodayWIB,
} from '@/lib/format'
import { createClient } from '@/lib/supabase/server'
import {
  DashboardCharts,
  type DailyPoint,
  type GroupPoint,
} from './dashboard-charts'
import { DashboardFilters } from './dashboard-filters'

type PeriodPreset = 'today' | '7d' | '30d' | 'month' | 'custom'

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{
    period?: string
    from?: string
    to?: string
    product?: string
    machine?: string
    error?: string
  }>
}) {
  await requireProfile()
  const params = await searchParams
  const today = getTodayWIB()

  const validPresets: PeriodPreset[] = ['today', '7d', '30d', 'month', 'custom']
  const preset: PeriodPreset = validPresets.includes(params.period as PeriodPreset)
    ? (params.period as PeriodPreset)
    : '30d'

  let fromDate = addDays(today, -29)
  let toDate = today

  if (preset === 'today') {
    fromDate = today
    toDate = today
  } else if (preset === '7d') {
    fromDate = addDays(today, -6)
    toDate = today
  } else if (preset === 'month') {
    fromDate = getMonthStart(today)
    toDate = today
  } else if (preset === 'custom') {
    if (params.from && /^\d{4}-\d{2}-\d{2}$/.test(params.from)) {
      fromDate = params.from
    }
    if (params.to && /^\d{4}-\d{2}-\d{2}$/.test(params.to)) {
      toDate = params.to
    }
    if (fromDate > toDate) {
      const tmp = fromDate
      fromDate = toDate
      toDate = tmp
    }
  }

  const supabase = await createClient()

  let query = supabase
    .from('production_records')
    .select(
      `
      production_date, target, good_qty, reject_qty, downtime_minutes,
      product:products(id, name, unit),
      machine:machines(id, name)
    `
    )
    .gte('production_date', fromDate)
    .lte('production_date', toDate)
    .order('production_date', { ascending: true })

  if (params.product) {
    query = query.eq('product_id', params.product)
  }
  if (params.machine) {
    query = query.eq('machine_id', params.machine)
  }

  const [recordsRes, productsRes, machinesRes] = await Promise.all([
    query,
    supabase.from('products').select('id, name').order('name'),
    supabase.from('machines').select('id, name').order('name'),
  ])

  const rows = (recordsRes.data ?? []).map((row) => {
    const unwrap = <T,>(v: T | T[] | null | undefined): T | null =>
      Array.isArray(v) ? (v[0] ?? null) : (v ?? null)
    return {
      production_date: row.production_date as string,
      target: Number(row.target),
      good_qty: Number(row.good_qty),
      reject_qty: Number(row.reject_qty),
      downtime_minutes: Number(row.downtime_minutes),
      product: unwrap(row.product as { id: string; name: string; unit: string } | { id: string; name: string; unit: string }[] | null),
      machine: unwrap(row.machine as { id: string; name: string } | { id: string; name: string }[] | null),
    }
  })

  let totalTarget = 0
  let totalGood = 0
  let totalReject = 0
  let totalDowntime = 0
  const units = new Set<string>()
  const dailyMap = new Map<string, DailyPoint>()
  const machineMap = new Map<string, GroupPoint>()
  const productMap = new Map<string, GroupPoint>()

  for (const r of rows) {
    totalTarget += r.target
    totalGood += r.good_qty
    totalReject += r.reject_qty
    totalDowntime += r.downtime_minutes
    if (r.product?.unit) units.add(r.product.unit.trim().toLowerCase())

    const d = dailyMap.get(r.production_date) ?? {
      date: r.production_date,
      label: formatShortDateID(r.production_date),
      good: 0,
      target: 0,
      reject: 0,
    }
    d.good += r.good_qty
    d.target += r.target
    d.reject += r.reject_qty
    dailyMap.set(r.production_date, d)

    const mName = r.machine?.name ?? 'Tanpa Mesin'
    const m = machineMap.get(mName) ?? { name: mName, good: 0, target: 0, reject: 0 }
    m.good += r.good_qty
    m.target += r.target
    m.reject += r.reject_qty
    machineMap.set(mName, m)

    const pName = r.product?.name ?? 'Tanpa Produk'
    const p = productMap.get(pName) ?? { name: pName, good: 0, target: 0, reject: 0 }
    p.good += r.good_qty
    p.target += r.target
    p.reject += r.reject_qty
    productMap.set(pName, p)
  }

  const daily = Array.from(dailyMap.values()).sort((a, b) =>
    a.date.localeCompare(b.date)
  )
  const byMachine = Array.from(machineMap.values()).sort((a, b) => b.good - a.good)
  const byProduct = Array.from(productMap.values()).sort((a, b) => b.good - a.good)

  const singleUnit = units.size === 1 ? Array.from(units)[0] : null
  const mixedUnits = units.size > 1

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Periode {formatDateID(fromDate)} – {formatDateID(toDate)}
          </p>
        </div>
        <Link
          href="/input"
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          <span>Input Produksi</span>
        </Link>
      </div>

      {params.error === 'forbidden' ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Akses ditolak. Halaman tersebut hanya dapat dibuka oleh Admin.</span>
        </div>
      ) : null}

      <DashboardFilters
        initialPreset={preset}
        initialFrom={fromDate}
        initialTo={toDate}
        initialProduct={params.product ?? ''}
        initialMachine={params.machine ?? ''}
        products={productsRes.data ?? []}
        machines={machinesRes.data ?? []}
      />

      {mixedUnits ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs text-blue-800 sm:text-sm">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Rentang data ini menggabungkan beberapa satuan produk ({Array.from(units).join(', ')}).
            Filter satu produk jika ingin melihat total dengan satuan tunggal.
          </span>
        </div>
      ) : null}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Total Hasil Bagus"
          value={`${formatNumber(totalGood)}${singleUnit ? ` ${singleUnit}` : ''}`}
          subtitle={
            totalTarget > 0
              ? `Dari target ${formatNumber(totalTarget)}${singleUnit ? ` ${singleUnit}` : ''}`
              : 'Belum ada target tercatat'
          }
          icon={CheckCircle2}
          tone="blue"
        />
        <KpiCard
          title="Pencapaian Target"
          value={formatPercent(totalGood, totalTarget)}
          subtitle="Hasil bagus ÷ target"
          icon={Target}
          tone="emerald"
        />
        <KpiCard
          title="Reject Rate"
          value={formatPercent(totalReject, totalGood + totalReject)}
          subtitle={`Total reject: ${formatNumber(totalReject)}${singleUnit ? ` ${singleUnit}` : ''}`}
          icon={XCircle}
          tone="red"
        />
        <KpiCard
          title="Total Downtime"
          value={`${formatNumber(totalDowntime)} mnt`}
          subtitle={`Dari ${rows.length} catatan produksi`}
          icon={Clock}
          tone="amber"
        />
      </div>

      {rows.length === 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm sm:p-14">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
            <BarChart3 className="h-6 w-6" />
          </div>
          <h2 className="text-base font-semibold text-slate-900">
            Belum ada data pada periode ini
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
            Ubah filter periode/produk/mesin atau mulai input data produksi untuk melihat grafik secara otomatis.
          </p>
          <Link
            href="/input"
            className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            <span>Input Data Pertama</span>
          </Link>
        </section>
      ) : (
        <DashboardCharts
          daily={daily}
          byMachine={byMachine}
          byProduct={byProduct}
        />
      )}
    </div>
  )
}

function KpiCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone,
}: {
  title: string
  value: string
  subtitle: string
  icon: typeof CheckCircle2
  tone: 'blue' | 'emerald' | 'red' | 'amber'
}) {
  const toneStyles = {
    blue: 'bg-blue-50 text-blue-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    red: 'bg-red-50 text-red-600',
    amber: 'bg-amber-50 text-amber-600',
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          {title}
        </p>
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${toneStyles[tone]}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
        {value}
      </p>
      <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
    </div>
  )
}
