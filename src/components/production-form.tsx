'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { AlertCircle, CheckCircle2, Loader2, Save } from 'lucide-react'
import { formatTimeShort } from '@/lib/format'
import type { ActionResult, Machine, Product, Shift } from '@/lib/types'
import {
  createProductionAction,
  updateProductionAction,
} from '@/app/(protected)/input/actions'

interface ProductionFormProps {
  mode: 'create' | 'edit'
  recordId?: string
  defaultDate: string
  products: Product[]
  machines: Machine[]
  shifts: Shift[]
  initialValues?: {
    production_date: string
    shift_id: string
    machine_id: string
    product_id: string
    target: number
    good_qty: number
    reject_qty: number
    downtime_minutes: number
    notes: string | null
  }
}

export function ProductionForm({
  mode,
  recordId,
  defaultDate,
  products,
  machines,
  shifts,
  initialValues,
}: ProductionFormProps) {
  const router = useRouter()
  const [feedback, setFeedback] = useState<ActionResult | null>(null)
  const [selectedProductId, setSelectedProductId] = useState(
    initialValues?.product_id ?? products[0]?.id ?? ''
  )
  const [isPending, startTransition] = useTransition()

  const selectedProduct = products.find((p) => p.id === selectedProductId)
  const hasMasterMissing =
    products.length === 0 || machines.length === 0 || shifts.length === 0

  function handleSubmit(formData: FormData) {
    setFeedback(null)
    startTransition(async () => {
      const res =
        mode === 'edit' && recordId
          ? await updateProductionAction(recordId, formData)
          : await createProductionAction(formData)

      setFeedback(res)
      if (res.ok && mode === 'edit') {
        router.push('/data?updated=1')
        router.refresh()
      }
      if (res.ok && mode === 'create') {
        const formEl = document.getElementById(
          'production-entry-form'
        ) as HTMLFormElement | null
        if (formEl) {
          ;(formEl.elements.namedItem('target') as HTMLInputElement).value = '0'
          ;(formEl.elements.namedItem('good_qty') as HTMLInputElement).value = '0'
          ;(formEl.elements.namedItem('reject_qty') as HTMLInputElement).value = '0'
          ;(formEl.elements.namedItem('downtime_minutes') as HTMLInputElement).value = '0'
          ;(formEl.elements.namedItem('notes') as HTMLTextAreaElement).value = ''
        }
      }
    })
  }

  return (
    <div className="space-y-4">
      {hasMasterMissing ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Data master belum lengkap (produk, mesin/line, atau shift aktif masih kosong).
            Minta Admin menambahkan data di menu <strong>Master</strong>.
          </span>
        </div>
      ) : null}

      {feedback ? (
        <div
          role={feedback.ok ? 'status' : 'alert'}
          className={`flex flex-col gap-2 rounded-xl border px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between ${
            feedback.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {feedback.ok ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          {feedback.ok && mode === 'create' ? (
            <Link
              href="/data"
              className="font-semibold text-emerald-900 underline underline-offset-2"
            >
              Lihat Data
            </Link>
          ) : null}
        </div>
      ) : null}

      <form
        id="production-entry-form"
        action={handleSubmit}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="production_date"
              className="block text-sm font-medium text-slate-700"
            >
              Tanggal Produksi
            </label>
            <input
              id="production_date"
              name="production_date"
              type="date"
              required
              defaultValue={initialValues?.production_date ?? defaultDate}
              className="block h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/15"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="shift_id"
              className="block text-sm font-medium text-slate-700"
            >
              Shift
            </label>
            <select
              id="shift_id"
              name="shift_id"
              required
              defaultValue={initialValues?.shift_id ?? shifts[0]?.id ?? ''}
              className="block h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/15"
            >
              <option value="" disabled>
                Pilih shift
              </option>
              {shifts.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({formatTimeShort(s.start_time)}–{formatTimeShort(s.end_time)})
                  {!s.active ? ' [Nonaktif]' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="machine_id"
              className="block text-sm font-medium text-slate-700"
            >
              Mesin / Line
            </label>
            <select
              id="machine_id"
              name="machine_id"
              required
              defaultValue={initialValues?.machine_id ?? machines[0]?.id ?? ''}
              className="block h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/15"
            >
              <option value="" disabled>
                Pilih mesin / line
              </option>
              {machines.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.code}){!m.active ? ' [Nonaktif]' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="product_id"
              className="block text-sm font-medium text-slate-700"
            >
              Produk
            </label>
            <select
              id="product_id"
              name="product_id"
              required
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="block h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/15"
            >
              <option value="" disabled>
                Pilih produk
              </option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.code} · {p.unit}){!p.active ? ' [Nonaktif]' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <label
              htmlFor="target"
              className="block text-sm font-medium text-slate-700"
            >
              Target {selectedProduct ? `(${selectedProduct.unit})` : ''}
            </label>
            <input
              id="target"
              name="target"
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              required
              defaultValue={initialValues?.target ?? 0}
              className="block h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/15"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="good_qty"
              className="block text-sm font-medium text-slate-700"
            >
              Hasil Bagus {selectedProduct ? `(${selectedProduct.unit})` : ''}
            </label>
            <input
              id="good_qty"
              name="good_qty"
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              required
              defaultValue={initialValues?.good_qty ?? 0}
              className="block h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/15"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="reject_qty"
              className="block text-sm font-medium text-slate-700"
            >
              Reject {selectedProduct ? `(${selectedProduct.unit})` : ''}
            </label>
            <input
              id="reject_qty"
              name="reject_qty"
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              required
              defaultValue={initialValues?.reject_qty ?? 0}
              className="block h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/15"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="downtime_minutes"
              className="block text-sm font-medium text-slate-700"
            >
              Downtime (menit)
            </label>
            <input
              id="downtime_minutes"
              name="downtime_minutes"
              type="number"
              inputMode="numeric"
              step="1"
              min="0"
              required
              defaultValue={initialValues?.downtime_minutes ?? 0}
              className="block h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/15"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="notes"
            className="block text-sm font-medium text-slate-700"
          >
            Catatan <span className="font-normal text-slate-400">(opsional)</span>
          </label>
          <textarea
            id="notes"
            name="notes"
            rows={3}
            maxLength={500}
            defaultValue={initialValues?.notes ?? ''}
            placeholder="Contoh: ganti mold, kendala sensor, dll."
            className="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/15"
          />
        </div>

        <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-end">
          {mode === 'edit' ? (
            <Link
              href="/data"
              className="inline-flex h-12 items-center justify-center rounded-xl border border-slate-200 px-5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Batal
            </Link>
          ) : null}
          <button
            type="submit"
            disabled={isPending || hasMasterMissing}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-base font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-3 focus:ring-blue-600/25 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {isPending ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Menyimpan...</span>
              </>
            ) : (
              <>
                <Save className="h-5 w-5" />
                <span>{mode === 'edit' ? 'Simpan Perubahan' : 'Simpan Produksi'}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
