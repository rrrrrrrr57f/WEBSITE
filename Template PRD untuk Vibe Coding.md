# PRD: Dashboard Data Produksi

Webapp untuk input data produksi dan melihat visualisasinya dalam periode yang bisa diatur. Bisa dipakai di HP dan desktop.

## 1. Tujuan

- Input data produksi jadi cepat dan konsisten karena pilihan diambil dari data master.
- Hasil produksi langsung terlihat dalam grafik, tanpa rekap manual.

## 2. Pengguna dan hak akses

| Aksi | Admin | User |
| --- | --- | --- |
| Kelola data master | Ya | Tidak |
| Kelola akun user | Ya | Tidak |
| Input data produksi | Ya | Ya |
| Edit dan hapus data produksi | Semua data | Data sendiri |
| Lihat dashboard | Ya | Ya |

Tidak ada daftar akun sendiri. Akun dibuat atau diundang oleh admin.

## 3. Scope versi pertama

1. Login.
2. Data master: produk, mesin/line, dan shift.
3. Form input dan daftar data produksi.
4. Dashboard dengan filter periode.
5. Kelola user.

**Nanti saja:** import Excel, export PDF, notifikasi, approval.

## 4. Data (asumsi, sesuaikan dengan produksi lo)

| Data | Field |
| --- | --- |
| Produk | kode, nama, satuan, aktif |
| Mesin/line | kode, nama, aktif |
| Shift | nama, jam mulai, jam selesai |
| Produksi | tanggal, shift, mesin/line, produk, target, hasil bagus, reject, downtime (menit), catatan, diinput oleh |

Data master yang sudah terpakai tidak dihapus, hanya dinonaktifkan.

## 5. Fitur dan kriteria selesai

### Input produksi

- Produk, mesin, dan shift dipilih dari dropdown.
- Tanggal otomatis terisi hari ini.
- Angka tidak boleh negatif.
- Muncul pesan sukses atau error setelah simpan.

### Dashboard

- Filter periode: hari ini, 7 hari, 30 hari, bulan ini, atau rentang sendiri.
- Filter produk dan mesin/line.
- Kartu ringkasan: total hasil bagus, pencapaian target (hasil bagus ÷ target), reject rate (reject ÷ (bagus + reject)), total downtime.
- Grafik garis untuk tren harian, grafik batang untuk perbandingan per mesin dan per produk.
- Jika tidak ada data, tampilkan keterangan kosong.

## 6. Desain

- Gaya bersih dan terang, latar putih abu, aksen biru.
- Desktop: menu di samping (Dashboard, Input, Data, Master, User).
- HP: menu di bawah, form satu kolom, tombol besar.

## 7. Teknis (rekomendasi)

- **Coding tool:** Google Antigravity.
- **Aplikasi:** Next.js (TypeScript) + Tailwind, grafik pakai Recharts.
- **Database dan login:** Supabase.
- **Hosting:** Vercel.
- **Keamanan:** hak akses diterapkan di database (Row Level Security), bukan cuma menyembunyikan menu. Secret key Supabase disimpan di environment variable server.

## 8. Tahapan build

1. Login, role, dan layout.
2. Data master.
3. Input dan daftar produksi.
4. Dashboard.
5. Kelola user, tes di HP, lalu deploy.

## 9. Aturan untuk AI

- Simpan PRD ini sebagai `docs/PRD.md`, dan aturan di bawah ini sebagai `AGENTS.md` di root project.
- Baca `docs/PRD.md` sebelum mengerjakan apa pun.
- Buat rencana dulu sebelum menulis kode.
- Kerjakan satu tahap, lalu berhenti dan tunggu gw tes.
- Jangan tambah fitur di luar scope.
- Kalau ada yang ambigu, tanya dulu.
