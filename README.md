# Dana Bansos

Aplikasi iuran dan penyaluran dana bantuan sosial. Status: T2 (koneksi Google). Buka /setup/google untuk penyiapan.

## Menjalankan di komputer

Perlu Node.js 22 atau lebih baru.

    npm install
    npm run dev      # http://localhost:3000
    npm run lint
    npm test
    npm run build

## Memasang di Vercel

1. Buat repositori GitHub baru (disarankan privat), lalu unggah isi folder ini.
2. Di vercel.com pilih Add New > Project, lalu impor repositori tersebut.
3. Biarkan pengaturan bawaan Next.js, lalu pilih Deploy.
   SESSION_SECRET wajib minimal 32 karakter.
