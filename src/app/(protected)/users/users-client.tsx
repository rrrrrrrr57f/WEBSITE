'use client'

import { useState, useTransition } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Pencil,
  Plus,
  Shield,
  User,
  X,
} from 'lucide-react'
import type { ActionResult, Profile } from '@/lib/types'
import {
  createUserAction,
  resetUserPasswordAction,
  updateUserProfileAction,
} from './actions'

export function UsersClient({
  users,
  currentAdminId,
  adminClientReady,
}: {
  users: Profile[]
  currentAdminId: string
  adminClientReady: boolean
}) {
  const [feedback, setFeedback] = useState<ActionResult | null>(null)
  const [showCreate, setShowCreate] = useState(false)
  const [editing, setEditing] = useState<Profile | null>(null)
  const [resetTarget, setResetTarget] = useState<Profile | null>(null)
  const [isPending, startTransition] = useTransition()

  function runAction(
    action: (fd: FormData) => Promise<ActionResult>,
    fd: FormData,
    onDone: () => void
  ) {
    setFeedback(null)
    startTransition(async () => {
      const res = await action(fd)
      setFeedback(res)
      if (res.ok) onDone()
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Kelola User
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Buat akun baru dengan email &amp; password awal, atur role, atau nonaktifkan akun.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFeedback(null)
            setShowCreate((prev) => !prev)
            setEditing(null)
            setResetTarget(null)
          }}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah User</span>
        </button>
      </div>

      {!adminClientReady ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Environment variable server <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-xs">SUPABASE_SECRET_KEY</code> belum
            diatur. Anda tetap bisa mengubah nama, role, dan status aktif user di bawah.
            Tambahkan <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-xs">SUPABASE_SECRET_KEY</code> di Vercel / <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-xs">.env.local</code> untuk
            mengaktifkan fitur buat user &amp; reset password dari aplikasi.
          </span>
        </div>
      ) : null}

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
            aria-label="Tutup pesan"
            className="opacity-70 hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      {/* Create User Form */}
      {showCreate ? (
        <div className="rounded-2xl border border-blue-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Buat Akun User Baru
            </h2>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form
            action={(fd) =>
              runAction(createUserAction, fd, () => setShowCreate(false))
            }
            className="grid gap-4 sm:grid-cols-2"
          >
            <div className="space-y-1">
              <label htmlFor="u-name" className="text-xs font-medium text-slate-600">
                Nama Lengkap
              </label>
              <input
                id="u-name"
                name="full_name"
                required
                placeholder="Budi Santoso"
                className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="u-email" className="text-xs font-medium text-slate-600">
                Email
              </label>
              <input
                id="u-email"
                name="email"
                type="email"
                required
                placeholder="operator@perusahaan.com"
                className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="u-pass" className="text-xs font-medium text-slate-600">
                Password Awal (min. 6 karakter)
              </label>
              <input
                id="u-pass"
                name="password"
                type="password"
                minLength={6}
                required
                placeholder="Password awal"
                className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="u-role" className="text-xs font-medium text-slate-600">
                Role
              </label>
              <select
                id="u-role"
                name="role"
                defaultValue="user"
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-blue-600 focus:outline-none"
              >
                <option value="user">User (Input &amp; Data sendiri)</option>
                <option value="admin">Admin (Akses penuh)</option>
              </select>
            </div>
            <div className="flex flex-col gap-2 sm:col-span-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="h-11 rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isPending || !adminClientReady}
                className="h-11 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {isPending ? 'Membuat akun...' : 'Buat Akun'}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {/* Edit User Form */}
      {editing ? (
        <div className="rounded-2xl border border-blue-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Edit User: {editing.email}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <form
            action={(fd) =>
              runAction(updateUserProfileAction, fd, () => setEditing(null))
            }
            className="grid gap-4 sm:grid-cols-3"
          >
            <input type="hidden" name="id" value={editing.id} />
            <div className="space-y-1">
              <label htmlFor="eu-name" className="text-xs font-medium text-slate-600">
                Nama Lengkap
              </label>
              <input
                id="eu-name"
                name="full_name"
                required
                defaultValue={editing.full_name}
                className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="eu-role" className="text-xs font-medium text-slate-600">
                Role
              </label>
              <select
                id="eu-role"
                name="role"
                defaultValue={editing.role}
                disabled={editing.id === currentAdminId}
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
              {editing.id === currentAdminId ? (
                <input type="hidden" name="role" value={editing.role} />
              ) : null}
            </div>
            <div className="space-y-1">
              <label htmlFor="eu-active" className="text-xs font-medium text-slate-600">
                Status Akun
              </label>
              <select
                id="eu-active"
                name="active"
                defaultValue={editing.active ? 'true' : 'false'}
                disabled={editing.id === currentAdminId}
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
              >
                <option value="true">Aktif</option>
                <option value="false">Nonaktif</option>
              </select>
              {editing.id === currentAdminId ? (
                <input type="hidden" name="active" value="true" />
              ) : null}
            </div>
            <div className="flex flex-col gap-2 sm:col-span-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="h-11 rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="h-11 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {isPending ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {/* Reset Password Form */}
      {resetTarget ? (
        <div className="rounded-2xl border border-blue-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Reset Password: {resetTarget.email}
            </h2>
            <button
              type="button"
              onClick={() => setResetTarget(null)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <form
            action={(fd) =>
              runAction(resetUserPasswordAction, fd, () => setResetTarget(null))
            }
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <input type="hidden" name="id" value={resetTarget.id} />
            <div className="flex-1 space-y-1">
              <label htmlFor="rp-pass" className="text-xs font-medium text-slate-600">
                Password Baru (min. 6 karakter)
              </label>
              <input
                id="rp-pass"
                name="password"
                type="password"
                minLength={6}
                required
                placeholder="Masukkan password baru"
                className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="h-11 rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isPending || !adminClientReady}
                className="h-11 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                Simpan Password
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {/* Users Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Nama</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {u.full_name || '-'}
                    {u.id === currentAdminId ? (
                      <span className="ml-2 text-xs text-slate-400">(Anda)</span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{u.email}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        u.role === 'admin'
                          ? 'bg-blue-50 text-blue-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {u.role === 'admin' ? (
                        <Shield className="h-3 w-3" />
                      ) : (
                        <User className="h-3 w-3" />
                      )}
                      {u.role === 'admin' ? 'Admin' : 'User'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        u.active
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {u.active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(u)
                          setShowCreate(false)
                          setResetTarget(null)
                        }}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        disabled={!adminClientReady}
                        onClick={() => {
                          setResetTarget(u)
                          setEditing(null)
                          setShowCreate(false)
                        }}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                      >
                        <KeyRound className="h-3.5 w-3.5" />
                        <span>Password</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 sm:hidden">
        {users.map((u) => (
          <div
            key={u.id}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-slate-900">
                  {u.full_name || '-'}
                  {u.id === currentAdminId ? (
                    <span className="ml-1.5 text-xs font-normal text-slate-400">
                      (Anda)
                    </span>
                  ) : null}
                </p>
                <p className="truncate text-xs text-slate-500">{u.email}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    u.role === 'admin'
                      ? 'bg-blue-50 text-blue-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {u.role === 'admin' ? 'Admin' : 'User'}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    u.active
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {u.active ? 'Aktif' : 'Nonaktif'}
                </span>
              </div>
            </div>
            <div className="mt-3 flex gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => {
                  setEditing(u)
                  setShowCreate(false)
                  setResetTarget(null)
                }}
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                disabled={!adminClientReady}
                onClick={() => {
                  setResetTarget(u)
                  setEditing(null)
                  setShowCreate(false)
                }}
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span>Password</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
