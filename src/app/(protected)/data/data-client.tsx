'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react'
import { formatDateID, formatNumber } from '@/lib/format'
import type { ActionResult, Machine, Product, ProductionRecord } from '@/lib/types'
import { deleteProductionAction } from '@/app/(protected)/input/actions'

interface DataClientProps {
  records: ProductionRecord[]
  products: Pick<Product, 'id' | 'name' | 'code'>[]
  machines: Pick<Machine, 'id' | 'name' | 'code'>[]
  currentUserId: string
  isAdmin: boolean
  initialFilters: {
    from: string
    to: string
    product: string
    machine: string
  }
  initialFeedback?: ActionResult | null
}

export function DataClient({
  records,
  products,
  machines,
  currentUserId,
  isAdmin,
  initialFilters,
  initialFeedback = null,
}: DataClientProps) {
  const router = useRouter()
  const [from, setFrom] = useState(initialFilters.from)
  const [to, setTo] = useState(initialFilters.to)
  const [productId, setProductId] = useState(initialFilters.product)
  const [machineId, setMachineId] = useState(initialFilters.machine)
  const [feedback, setFeedback] = useState<ActionResult | null>(initialFeedback)
  const [isPending, startTransition] = useTransition()

  function applyFilters(e: React.FormEvent) {
    e.preventDefault()
    const params = new URLSearchParams()
    if (from) params.set('from', from)
    if (to) params.set('to', to)
    if (productId) params.set('product', productId)
    if (machineId) params.set('machine', machineId)
    const qs = params.toString()
    router.push(qs ? `/data?${qs}` : '/data')
  }

  function resetFilters() {
    setFrom('')
    setTo('')
    setProductId('')
    setMachineId('')
    router.push('/data')
  }

  function handleDelete(id: string) {
    if (!window.confirm('Hapus data produksi ini?')) return
    setFeedback(null)
    startTransition(async () => {
      const res = await deleteProductionAction(id)
      setFeedback(res)
      if (res.ok) router.refresh()
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Data Produksi
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isAdmin
              ? 'Sebagai Admin, Anda dapat mengubah dan menghapus semua data.'
              : 'Anda dapat mengubah dan menghapus data yang Anda input sendiri.'}
          </p>
        </div>

        <Link
          href="/input"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          <span>Input Produksi</span>
        </Link>
      </div>

      {/* Filters */}
      <form
        onSubmit={applyFilters}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5"
      >
        <div className="space-y-1">
          <label htmlFor="filter-from" className="text-xs font-medium text-slate-600">
            Dari Tanggal
          </label>
          <input
            id="filter-from"
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="h-10 w-full rounded-lg border border-slate-300 px-2.5 text-sm focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="filter-to" className="text-xs font-medium text-slate-600">
            Sampai Tanggal
          </label>
          <input
            id="filter-to"
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="h-10 w-full rounded-lg border border-slate-300 px-2.5 text-sm focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="filter-product" className="text-xs font-medium text-slate-600">
            Produk
          </label>
          <select
            id="filter-product"
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm focus:border-blue-600 focus:outline-none"
          >
            <option value="">Semua Produk</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label htmlFor="filter-machine" className="text-xs font-medium text-slate-600">
            Mesin / Line
          </label>
          <select
            id="filter-machine"
            value={machineId}
            onChange={(e) => setMachineId(e.target.value)}
            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm focus:border-blue-600 focus:outline-none"
          >
            <option value="">Semua Mesin</option>
            {machines.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-end gap-2">
          <button
            type="submit"
            className="h-10 flex-1 rounded-lg bg-blue-600 px-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Filter
          </button>
          <button
            type="button"
            onClick={resetFilters}
            className="h-10 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Reset
          </button>
        </div>
      </form>

      {feedback ? (
        <div
          role={feedback.ok ? 'status' : 'alert'}
          className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
            feedback.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {feedback.ok ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span className="flex-1">{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="opacity-70 hover:opacity-100"
            aria-label="Tutup pesan"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      {records.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <p className="text-base font-semibold text-slate-900">
            Belum ada data produksi
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Belum ada entri yang cocok dengan filter saat ini.
          </p>
          <Link
            href="/input"
            className="mt-4 inline-flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Input Produksi</span>
          </Link>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Tanggal</th>
                    <th className="px-4 py-3">Shift</th>
                    <th className="px-4 py-3">Mesin</th>
                    <th className="px-4 py-3">Produk</th>
                    <th className="px-4 py-3 text-right">Target</th>
                    <th className="px-4 py-3 text-right">Bagus</th>
                    <th className="px-4 py-3 text-right">Reject</th>
                    <th className="px-4 py-3 text-right">Downtime</th>
                    <th className="px-4 py-3">Diinput Oleh</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((r) => {
                    const canModify = isAdmin || r.created_by === currentUserId
                    const unit = r.product?.unit ?? ''
                    return (
                      <tr
                        key={r.id}
                        className="border-t border-slate-100 hover:bg-slate-50/70"
                      >
                        <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                          {formatDateID(r.production_date)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                          {r.shift?.name ?? '-'}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                          {r.machine?.name ?? '-'}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-slate-900">
                            {r.product?.name ?? '-'}
                          </div>
                          {r.notes ? (
                            <p className="mt-0.5 max-w-[200px] truncate text-xs text-slate-400">
                              {r.notes}
                            </p>
                          ) : null}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-slate-700">
                          {formatNumber(Number(r.target))} {unit}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums text-emerald-700">
                          {formatNumber(Number(r.good_qty))} {unit}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-red-600">
                          {formatNumber(Number(r.reject_qty))} {unit}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-slate-700">
                          {formatNumber(Number(r.downtime_minutes))} mnt
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                          {r.operator?.display_name || '-'}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right">
                          {canModify ? (
                            <div className="inline-flex items-center gap-1.5">
                              <Link
                                href={`/data/${r.id}/edit`}
                                className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                                <span>Edit</span>
                              </Link>
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() => handleDelete(r.id)}
                                className="inline-flex h-8 items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Hapus</span>
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile / Tablet Cards */}
          <div className="space-y-3 lg:hidden">
            {records.map((r) => {
              const canModify = isAdmin || r.created_by === currentUserId
              const unit = r.product?.unit ?? ''
              return (
                <article
                  key={r.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-medium text-blue-700">
                        {formatDateID(r.production_date)} · {r.shift?.name ?? '-'}
                      </p>
                      <h3 className="mt-0.5 text-base font-semibold text-slate-900">
                        {r.product?.name ?? '-'}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {r.machine?.name ?? '-'} · Oleh:{' '}
                        {r.operator?.display_name || '-'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-xs sm:grid-cols-4">
                    <div>
                      <span className="text-slate-500">Target</span>
                      <p className="font-semibold text-slate-900">
                        {formatNumber(Number(r.target))} {unit}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">Bagus</span>
                      <p className="font-semibold text-emerald-700">
                        {formatNumber(Number(r.good_qty))} {unit}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">Reject</span>
                      <p className="font-semibold text-red-600">
                        {formatNumber(Number(r.reject_qty))} {unit}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">Downtime</span>
                      <p className="font-semibold text-slate-900">
                        {formatNumber(Number(r.downtime_minutes))} mnt
                      </p>
                    </div>
                  </div>

                  {r.notes ? (
                    <p className="mt-2.5 text-xs text-slate-600">
                      Catatan: {r.notes}
                    </p>
                  ) : null}

                  {canModify ? (
                    <div className="mt-3 flex gap-2 border-t border-slate-100 pt-3">
                      <Link
                        href={`/data/${r.id}/edit`}
                        className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </Link>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleDelete(r.id)}
                        className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  ) : null}
                </article>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
