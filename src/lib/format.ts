export function getTodayWIB(): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
  return formatter.format(new Date())
}

export function addDays(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day + days))
  return date.toISOString().slice(0, 10)
}

export function getMonthStart(isoDate: string): string {
  return `${isoDate.slice(0, 7)}-01`
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 2,
  }).format(value)
}

export function formatPercent(numerator: number, denominator: number): string {
  if (!Number.isFinite(denominator) || denominator <= 0) {
    return '—'
  }
  const pct = (numerator / denominator) * 100
  return `${new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 1,
    minimumFractionDigits: pct > 0 && pct < 1 ? 1 : 0,
  }).format(pct)}%`
}

export function formatDateID(isoDate: string): string {
  if (!isoDate) return '-'
  const [year, month, day] = isoDate.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

export function formatShortDateID(isoDate: string): string {
  if (!isoDate) return '-'
  const [year, month, day] = isoDate.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    timeZone: 'UTC',
  }).format(date)
}

export function formatTimeShort(timeValue: string): string {
  return timeValue ? timeValue.slice(0, 5) : ''
}

export function translateDbError(
  error: { code?: string; message?: string } | null | undefined,
  fallback = 'Terjadi kesalahan saat menyimpan data.'
): string {
  if (!error) return fallback
  if (error.code === '23505') {
    return 'Data dengan kode atau nama yang sama sudah ada.'
  }
  if (error.code === '23503') {
    return 'Data tidak dapat dihapus karena sudah terpakai pada transaksi produksi. Nonaktifkan saja.'
  }
  if (error.code === '23514') {
    return 'Nilai input tidak valid. Pastikan angka tidak negatif dan teks wajib terisi.'
  }
  if (error.code === '42501') {
    return 'Anda tidak memiliki izin untuk melakukan aksi ini.'
  }
  return error.message || fallback
}
