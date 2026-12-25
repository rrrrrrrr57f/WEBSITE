'use client'

import { useState, useTransition } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Cpu,
  Package,
  Pencil,
  Plus,
  Power,
  Trash2,
  X,
} from 'lucide-react'
import { formatTimeShort } from '@/lib/format'
import type { ActionResult, Machine, Product, Shift } from '@/lib/types'
import {
  deleteMasterItemAction,
  saveMachineAction,
  saveProductAction,
  saveShiftAction,
  toggleMasterActiveAction,
} from './actions'

type TabKey = 'products' | 'machines' | 'shifts'

interface MasterClientProps {
  products: Product[]
  machines: Machine[]
  shifts: Shift[]
}

export function MasterClient({ products, machines, shifts }: MasterClientProps) {
  const [tab, setTab] = useState<TabKey>('products')
  const [feedback, setFeedback] = useState<ActionResult | null>(null)
  const [isPending, startTransition] = useTransition()

  const [editingProduct, setEditingProduct] = useState<Product | 'new' | null>(null)
  const [editingMachine, setEditingMachine] = useState<Machine | 'new' | null>(null)
  const [editingShift, setEditingShift] = useState<Shift | 'new' | null>(null)

  function handleSave(action: (fd: FormData) => Promise<ActionResult>, fd: FormData, onDone: () => void) {
    setFeedback(null)
    startTransition(async () => {
      const res = await action(fd)
      setFeedback(res)
      if (res.ok) onDone()
    })
  }

  function handleToggle(table: TabKey, id: string, currentActive: boolean) {
    setFeedback(null)
    startTransition(async () => {
      const res = await toggleMasterActiveAction(table, id, !currentActive)
      setFeedback(res)
    })
  }

  function handleDelete(table: TabKey, id: string, label: string) {
    if (!window.confirm(`Hapus "${label}"?`)) return
    setFeedback(null)
    startTransition(async () => {
      const res = await deleteMasterItemAction(table, id)
      setFeedback(res)
    })
  }

  function openAdd() {
    setFeedback(null)
    if (tab === 'products') setEditingProduct('new')
    if (tab === 'machines') setEditingMachine('new')
    if (tab === 'shifts') setEditingShift('new')
  }

  const tabs: { key: TabKey; label: string; count: number; icon: typeof Package }[] = [
    { key: 'products', label: 'Produk', count: products.length, icon: Package },
    { key: 'machines', label: 'Mesin / Line', count: machines.length, icon: Cpu },
    { key: 'shifts', label: 'Shift', count: shifts.length, icon: Clock },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Data Master
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Data yang sudah terpakai pada produksi tidak dihapus, cukup dinonaktifkan.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          <span>
            Tambah{' '}
            {tab === 'products' ? 'Produk' : tab === 'machines' ? 'Mesin' : 'Shift'}
          </span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map((item) => {
          const Icon = item.icon
          const active = tab === item.key
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setTab(item.key)
                setFeedback(null)
              }}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                active
                  ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {item.count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Feedback */}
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

      {/* Inline Add/Edit Forms */}
      {editingProduct ? (
        <div className="rounded-2xl border border-blue-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              {editingProduct === 'new' ? 'Tambah Produk' : 'Edit Produk'}
            </h2>
            <button
              type="button"
              onClick={() => setEditingProduct(null)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Tutup form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <form
            action={(fd) =>
              handleSave(saveProductAction, fd, () => setEditingProduct(null))
            }
            className="grid gap-4 sm:grid-cols-3"
          >
            <input
              type="hidden"
              name="id"
              value={editingProduct === 'new' ? '' : editingProduct.id}
            />
            <div className="space-y-1">
              <label htmlFor="prod-code" className="text-xs font-medium text-slate-600">
                Kode
              </label>
              <input
                id="prod-code"
                name="code"
                required
                defaultValue={editingProduct === 'new' ? '' : editingProduct.code}
                placeholder="PRD-004"
                className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="prod-name" className="text-xs font-medium text-slate-600">
                Nama Produk
              </label>
              <input
                id="prod-name"
                name="name"
                required
                defaultValue={editingProduct === 'new' ? '' : editingProduct.name}
                placeholder="Nama produk"
                className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="prod-unit" className="text-xs font-medium text-slate-600">
                Satuan
              </label>
              <input
                id="prod-unit"
                name="unit"
                required
                defaultValue={editingProduct === 'new' ? 'pcs' : editingProduct.unit}
                placeholder="pcs / kg / box"
                className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>
            <div className="flex flex-col gap-2 sm:col-span-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="h-11 rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="h-11 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {isPending ? 'Menyimpan...' : 'Simpan Produk'}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {editingMachine ? (
        <div className="rounded-2xl border border-blue-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              {editingMachine === 'new' ? 'Tambah Mesin / Line' : 'Edit Mesin / Line'}
            </h2>
            <button
              type="button"
              onClick={() => setEditingMachine(null)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Tutup form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <form
            action={(fd) =>
              handleSave(saveMachineAction, fd, () => setEditingMachine(null))
            }
            className="grid gap-4 sm:grid-cols-2"
          >
            <input
              type="hidden"
              name="id"
              value={editingMachine === 'new' ? '' : editingMachine.id}
            />
            <div className="space-y-1">
              <label htmlFor="mach-code" className="text-xs font-medium text-slate-600">
                Kode
              </label>
              <input
                id="mach-code"
                name="code"
                required
                defaultValue={editingMachine === 'new' ? '' : editingMachine.code}
                placeholder="LINE-04"
                className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="mach-name" className="text-xs font-medium text-slate-600">
                Nama Mesin / Line
              </label>
              <input
                id="mach-name"
                name="name"
                required
                defaultValue={editingMachine === 'new' ? '' : editingMachine.name}
                placeholder="Line 4"
                className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>
            <div className="flex flex-col gap-2 sm:col-span-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setEditingMachine(null)}
                className="h-11 rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="h-11 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {isPending ? 'Menyimpan...' : 'Simpan Mesin'}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {editingShift ? (
        <div className="rounded-2xl border border-blue-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              {editingShift === 'new' ? 'Tambah Shift' : 'Edit Shift'}
            </h2>
            <button
              type="button"
              onClick={() => setEditingShift(null)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Tutup form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <form
            action={(fd) =>
              handleSave(saveShiftAction, fd, () => setEditingShift(null))
            }
            className="grid gap-4 sm:grid-cols-3"
          >
            <input
              type="hidden"
              name="id"
              value={editingShift === 'new' ? '' : editingShift.id}
            />
            <div className="space-y-1">
              <label htmlFor="shift-name" className="text-xs font-medium text-slate-600">
                Nama Shift
              </label>
              <input
                id="shift-name"
                name="name"
                required
                defaultValue={editingShift === 'new' ? '' : editingShift.name}
                placeholder="Shift 1 (Pagi)"
                className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="shift-start" className="text-xs font-medium text-slate-600">
                Jam Mulai
              </label>
              <input
                id="shift-start"
                name="start_time"
                type="time"
                required
                defaultValue={
                  editingShift === 'new'
                    ? '07:00'
                    : formatTimeShort(editingShift.start_time)
                }
                className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="shift-end" className="text-xs font-medium text-slate-600">
                Jam Selesai
              </label>
              <input
                id="shift-end"
                name="end_time"
                type="time"
                required
                defaultValue={
                  editingShift === 'new'
                    ? '15:00'
                    : formatTimeShort(editingShift.end_time)
                }
                className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>
            <div className="flex flex-col gap-2 sm:col-span-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setEditingShift(null)}
                className="h-11 rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="h-11 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {isPending ? 'Menyimpan...' : 'Simpan Shift'}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {/* Products Table */}
      {tab === 'products' ? (
        <MasterTableCard
          emptyText="Belum ada data produk. Klik Tambah Produk untuk memulai."
          isEmpty={products.length === 0}
          headers={['Kode', 'Nama Produk', 'Satuan', 'Status', 'Aksi']}
          desktopRows={products.map((p) => (
            <tr key={p.id} className="border-t border-slate-100 hover:bg-slate-50/70">
              <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">
                {p.code}
              </td>
              <td className="px-4 py-3 text-sm font-medium text-slate-900">
                {p.name}
              </td>
              <td className="px-4 py-3 text-sm text-slate-600">{p.unit}</td>
              <td className="px-4 py-3">
                <StatusBadge active={p.active} used={p.used} />
              </td>
              <td className="px-4 py-3">
                <RowActions
                  active={p.active}
                  used={Boolean(p.used)}
                  disabled={isPending}
                  onEdit={() => {
                    setFeedback(null)
                    setEditingProduct(p)
                  }}
                  onToggle={() => handleToggle('products', p.id, p.active)}
                  onDelete={() => handleDelete('products', p.id, p.name)}
                />
              </td>
            </tr>
          ))}
          mobileCards={products.map((p) => (
            <div key={p.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-xs font-semibold text-slate-500">
                    {p.code}
                  </p>
                  <p className="text-base font-semibold text-slate-900">{p.name}</p>
                  <p className="text-xs text-slate-500">Satuan: {p.unit}</p>
                </div>
                <StatusBadge active={p.active} used={p.used} />
              </div>
              <div className="mt-3 border-t border-slate-100 pt-3">
                <RowActions
                  active={p.active}
                  used={Boolean(p.used)}
                  disabled={isPending}
                  onEdit={() => {
                    setFeedback(null)
                    setEditingProduct(p)
                  }}
                  onToggle={() => handleToggle('products', p.id, p.active)}
                  onDelete={() => handleDelete('products', p.id, p.name)}
                />
              </div>
            </div>
          ))}
        />
      ) : null}

      {/* Machines Table */}
      {tab === 'machines' ? (
        <MasterTableCard
          emptyText="Belum ada data mesin/line. Klik Tambah Mesin untuk memulai."
          isEmpty={machines.length === 0}
          headers={['Kode', 'Nama Mesin / Line', 'Status', 'Aksi']}
          desktopRows={machines.map((m) => (
            <tr key={m.id} className="border-t border-slate-100 hover:bg-slate-50/70">
              <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">
                {m.code}
              </td>
              <td className="px-4 py-3 text-sm font-medium text-slate-900">
                {m.name}
              </td>
              <td className="px-4 py-3">
                <StatusBadge active={m.active} used={m.used} />
              </td>
              <td className="px-4 py-3">
                <RowActions
                  active={m.active}
                  used={Boolean(m.used)}
                  disabled={isPending}
                  onEdit={() => {
                    setFeedback(null)
                    setEditingMachine(m)
                  }}
                  onToggle={() => handleToggle('machines', m.id, m.active)}
                  onDelete={() => handleDelete('machines', m.id, m.name)}
                />
              </td>
            </tr>
          ))}
          mobileCards={machines.map((m) => (
            <div key={m.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-xs font-semibold text-slate-500">
                    {m.code}
                  </p>
                  <p className="text-base font-semibold text-slate-900">{m.name}</p>
                </div>
                <StatusBadge active={m.active} used={m.used} />
              </div>
              <div className="mt-3 border-t border-slate-100 pt-3">
                <RowActions
                  active={m.active}
                  used={Boolean(m.used)}
                  disabled={isPending}
                  onEdit={() => {
                    setFeedback(null)
                    setEditingMachine(m)
                  }}
                  onToggle={() => handleToggle('machines', m.id, m.active)}
                  onDelete={() => handleDelete('machines', m.id, m.name)}
                />
              </div>
            </div>
          ))}
        />
      ) : null}

      {/* Shifts Table */}
      {tab === 'shifts' ? (
        <MasterTableCard
          emptyText="Belum ada data shift. Klik Tambah Shift untuk memulai."
          isEmpty={shifts.length === 0}
          headers={['Nama Shift', 'Jam Kerja', 'Status', 'Aksi']}
          desktopRows={shifts.map((s) => (
            <tr key={s.id} className="border-t border-slate-100 hover:bg-slate-50/70">
              <td className="px-4 py-3 text-sm font-medium text-slate-900">
                {s.name}
              </td>
              <td className="px-4 py-3 text-sm text-slate-600">
                {formatTimeShort(s.start_time)} – {formatTimeShort(s.end_time)}
              </td>
              <td className="px-4 py-3">
                <StatusBadge active={s.active} used={s.used} />
              </td>
              <td className="px-4 py-3">
                <RowActions
                  active={s.active}
                  used={Boolean(s.used)}
                  disabled={isPending}
                  onEdit={() => {
                    setFeedback(null)
                    setEditingShift(s)
                  }}
                  onToggle={() => handleToggle('shifts', s.id, s.active)}
                  onDelete={() => handleDelete('shifts', s.id, s.name)}
                />
              </td>
            </tr>
          ))}
          mobileCards={shifts.map((s) => (
            <div key={s.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-base font-semibold text-slate-900">{s.name}</p>
                  <p className="text-xs text-slate-500">
                    {formatTimeShort(s.start_time)} – {formatTimeShort(s.end_time)}
                  </p>
                </div>
                <StatusBadge active={s.active} used={s.used} />
              </div>
              <div className="mt-3 border-t border-slate-100 pt-3">
                <RowActions
                  active={s.active}
                  used={Boolean(s.used)}
                  disabled={isPending}
                  onEdit={() => {
                    setFeedback(null)
                    setEditingShift(s)
                  }}
                  onToggle={() => handleToggle('shifts', s.id, s.active)}
                  onDelete={() => handleDelete('shifts', s.id, s.name)}
                />
              </div>
            </div>
          ))}
        />
      ) : null}
    </div>
  )
}

function StatusBadge({ active, used }: { active: boolean; used?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span
        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
          active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
        }`}
      >
        {active ? 'Aktif' : 'Nonaktif'}
      </span>
      {used ? (
        <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
          Terpakai
        </span>
      ) : null}
    </div>
  )
}

function RowActions({
  active,
  used,
  disabled,
  onEdit,
  onToggle,
  onDelete,
}: {
  active: boolean
  used: boolean
  disabled: boolean
  onEdit: () => void
  onToggle: () => void
  onDelete: () => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={disabled}
        onClick={onEdit}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
      >
        <Pencil className="h-3.5 w-3.5" />
        <span>Edit</span>
      </button>
      <button
        type="button"
        disabled={disabled}
        onClick={onToggle}
        className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium disabled:opacity-50 ${
          active
            ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
            : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
        }`}
      >
        <Power className="h-3.5 w-3.5" />
        <span>{active ? 'Nonaktifkan' : 'Aktifkan'}</span>
      </button>
      {!used ? (
        <button
          type="button"
          disabled={disabled}
          onClick={onDelete}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Hapus</span>
        </button>
      ) : null}
    </div>
  )
}

function MasterTableCard({
  isEmpty,
  emptyText,
  headers,
  desktopRows,
  mobileCards,
}: {
  isEmpty: boolean
  emptyText: string
  headers: string[]
  desktopRows: React.ReactNode
  mobileCards: React.ReactNode
}) {
  if (isEmpty) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 shadow-sm">
        {emptyText}
      </div>
    )
  }

  return (
    <>
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                {headers.map((h) => (
                  <th key={h} className="px-4 py-3">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>{desktopRows}</tbody>
          </table>
        </div>
      </div>

      <div className="space-y-3 sm:hidden">{mobileCards}</div>
    </>
  )
}
