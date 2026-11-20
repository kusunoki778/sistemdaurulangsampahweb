# Livora Web

Situs publik dan CMS admin Livora. Dibangun dengan React dan Vite.

## Menjalankan

```bash
npm install
npm run dev
```

Buka alamat yang ditampilkan Vite. Permintaan ke `/api` diteruskan ke backend Laravel pada `http://127.0.0.1:8000` melalui proxy di `vite.config.js`.

## Build

```bash
npm run lint
npm run build
```

Hasil build ada di `dist/` dan siap dipasang di Vercel. Konfigurasi deploy ada di `vercel.json`.

## Deploy Vercel

Set `VITE_API_URL` ke `https://livora-backend-txpl.onrender.com/api`. Tanpa variabel ini, build produksi memakai alamat cadangan yang sama.

## Struktur penting

- `src/pages/`: halaman publik dan halaman admin
- `src/components/`: komponen antarmuka, termasuk form login dan widget captcha
- `src/api/`: pemanggil endpoint backend
- `docs/`: audit web dan mockup desain

## Catatan keamanan

Jangan menaruh kunci API, token pembayaran, atau kredensial backend di kode frontend. Semua permintaan sensitif harus lewat backend.
