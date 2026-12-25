# AGENTS.md

Aturan kerja untuk AI pada project **Dashboard Data Produksi**:

- Baca `docs/PRD.md` sebelum mengerjakan apa pun.
- Buat rencana dulu sebelum menulis kode.
- Kerjakan satu tahap sesuai `docs/PRD.md` (Bagian 8), lalu berhenti dan tunggu user tes sebelum lanjut ke tahap berikutnya.
- Jangan tambah fitur di luar scope (import Excel, export PDF, notifikasi, approval ditunda).
- Kalau ada yang ambigu, tanya dulu sebelum berasumsi.
- Terapkan hak akses di database (Supabase Row Level Security), bukan hanya menyembunyikan menu di UI.
- Simpan secret key Supabase hanya di environment variable server (jangan pernah gunakan prefix `NEXT_PUBLIC_` untuk secret/service role key).
