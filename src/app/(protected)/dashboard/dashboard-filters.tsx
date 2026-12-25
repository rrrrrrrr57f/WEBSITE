'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

type PeriodPreset = 'today' | '7d' | '30d' | 'month' | 'custom'

const PRESETS: { key: PeriodPreset; label: string }[] = [
  { key: 'today', label: 'Hari ini' },
  { key: '7d', label: '7 hari' },
  { key: '30d', label: '30 hari' },
  { key: 'month', label: 'Bulan ini' },
  { key: 'custom', label: 'Rentang sendiri' },
]

export function DashboardFilters({
  initialPreset,
  initialFrom,
  initialTo,
  initialProduct,
  initialMachine,
  products,
  machines,
}: {
  initialPreset: PeriodPreset
  initialFrom: string
  initialTo: string
  initialProduct: string
  initialMachine: string
  products: { id: string; name: string }[]
  machines: { id: string; name: string }[]
}) {
  const router = useRouter()
  const [preset, setPreset] = useState<PeriodPreset>(initialPreset)
  const [from, setFrom] = useState(initialFrom)
  const [to, setTo] = useState(initialTo)
  const [product, setProduct] = useState(initialProduct)
  const [machine, setMachine] = useState(initialMachine)

  function navigate(next: {
    preset: PeriodPreset
    from?: string
    to?: string
    product?: string
    machine?: string
  }) {
    const params = new URLSearchParams()
    params.set('period', next.preset)
    if (next.preset === 'custom') {
      if (next.from) params.set('from', next.from)
      if (next.to) params.set('to', next.to)
    }
    if (next.product) params.set('product', next.product)
    if (next.machine) params.set('machine', next.machine)
    router.push(`/dashboard?${params.toString()}`)
  }

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => {
          const active = preset === p.key
          return (
            <button
              key={p.key}
              type="button"
              onClick={() => {
                setPreset(p.key)
                if (p.key !== 'custom') {
                  navigate({ preset: p.key, product, machine })
                }
              }}
              className={`h-9 rounded-xl border px-3.5 text-xs font-semibold transition sm:text-sm ${
                active
                  ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {p.label}
            </button>
          )
        })}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          navigate({ preset, from, to, product, machine })
        }}
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5"
      >
        {preset === 'custom' ? (
          <>
            <div className="space-y-1">
              <label htmlFor="dash-from" className="text-xs font-medium text-slate-600">
                Dari
              </label>
              <input
                id="dash-from"
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                required
                className="h-10 w-full rounded-lg border border-slate-300 px-2.5 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="dash-to" className="text-xs font-medium text-slate-600">
                Sampai
              </label>
              <input
                id="dash-to"
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                required
                className="h-10 w-full rounded-lg border border-slate-300 px-2.5 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
          </>
        ) : null}

        <div className="space-y-1">
          <label htmlFor="dash-product" className="text-xs font-medium text-slate-600">
            Produk
          </label>
          <select
            id="dash-product"
            value={product}
            onChange={(e) => {
              const val = e.target.value
              setProduct(val)
              if (preset !== 'custom') {
                navigate({ preset, product: val, machine })
              }
            }}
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
          <label htmlFor="dash-machine" className="text-xs font-medium text-slate-600">
            Mesin / Line
          </label>
          <select
            id="dash-machine"
            value={machine}
            onChange={(e) => {
              const val = e.target.value
              setMachine(val)
              if (preset !== 'custom') {
                navigate({ preset, product, machine: val })
              }
            }}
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

        {preset === 'custom' ? (
          <div className="flex items-end">
            <button
              type="submit"
              className="h-10 w-full rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Terapkan
            </button>
          </div>
        ) : null}
      </form>
    </div>
  )
}
