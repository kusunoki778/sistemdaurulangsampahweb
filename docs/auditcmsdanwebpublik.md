# Final Audit Web Publik & CMS Admin Livora

## 1. Kesimpulan umum

Web publik dan CMS Livora sudah memiliki fondasi yang baik untuk MVP. Fokus perbaikan bukan menambah banyak fitur, tetapi:

- Memperjelas alur pengguna.
- Memperkuat workflow admin.
- Menjaga konsistensi visual.
- Meningkatkan responsive behavior.
- Memperkuat stabilitas dan error handling.
- Menambahkan SEO pada web publik.
- Menerapkan dua role sederhana: admin dan operator.

---

# 2. Web Publik

## 2.1 Fungsi utama

Web publik digunakan untuk:

- Memperkenalkan Livora.
- Menjelaskan cara kerja bank sampah offline.
- Menampilkan katalog jenis sampah.
- Menampilkan artikel edukasi.
- Menampilkan informasi reward.
- Mengarahkan pengguna ke aplikasi mobile.
- Menyediakan form kontak.

Web publik tidak digunakan untuk transaksi utama. Transaksi dilakukan melalui aplikasi mobile.

## 1.1 Batas scope produk

- Livora menggunakan direct drop-off; tidak ada layanan jemput sampah.
- Tidak ada tracking driver, GPS, atau daftar lokasi mitra pihak ketiga.
- Web publik berfungsi sebagai informasi dan edukasi.
- CMS berfungsi sebagai alat operasional admin/operator.
- Transaksi user dilakukan melalui aplikasi mobile.
- Saldo digital pada mode demo adalah saldo simulasi, bukan uang yang dapat dicairkan.

Agent harus mempertahankan batas scope ini saat menambah fitur atau mengubah alur.

## 2.2 Struktur halaman

Home
Katalog Sampah
Artikel
Detail Artikel
Tentang Livora
Kontak
Download Aplikasi

Navbar harus sederhana dan mudah dipahami.

## 2.3 Perbaikan homepage

Urutan konten yang disarankan:

Hero utama
↓
Cara kerja Livora
↓
Dampak lingkungan
↓
Katalog sampah
↓
Reward
↓
Artikel edukasi
↓
Ajakan download aplikasi
↓
Footer

Hero harus menjawab:

- Livora itu apa?
- Apa manfaatnya?
- Apa tindakan yang harus dilakukan user?

Contoh CTA:

Download Aplikasi
Lihat Cara Kerja

## 2.4 Perbaikan katalog sampah

Setiap jenis sampah harus menampilkan:

- Nama.
- Kategori.
- Satuan.
- Nilai koin.
- Deskripsi.
- Status diterima atau tidak.
- Cara menyiapkan sampah.

Contoh:

Botol Plastik
Kategori: Plastik
Nilai: 25 koin/kg
Status: Diterima

Jangan menampilkan layanan jemput sampah karena konsep Livora menggunakan direct drop-off.

## 2.4b Standar istilah dan copywriting

Bagian ini mencatat keputusan istilah yang wajib dipakai konsisten di web publik, CMS, dan mobile. Alasannya bukan gaya bahasa semata, tetapi mencegah salah paham yang pernah terjadi.

| Istilah baku | Jangan dipakai | Alasan |
|---|---|---|
| `koin` | `poin`, `Koin Eco` | Satu satuan saja. Dua nama untuk hal yang sama membuat member ragu apakah nilainya beda. |
| `member` | `anggota`, `user` | Mekanismenya: unduh APK, daftar, baru resmi jadi member dan boleh setor serta tukar reward. Sebutan ini juga dipakai di aplikasi. |
| `QR Pengambilan Hadiah` | `QR Pengambilan Hadiah`, `pengambilan` | Kata "pengambilan" dibaca sebagai layanan jemput sampah, kebalikan dari maksud sebenarnya. |
| `pencairan` | `payout` | Teks yang dilihat member memakai bahasa Indonesia. |
| `Saldo Rupiah` | `Dana`, `saldo digital` | Uang internal Livora, bukan saldo DANA. |
| `DANA` | `dana` | Hanya sebagai nama merek e-wallet. |
| `Xendit` | disamarkan total | Nama provider perlu disebut supaya member paham ke mana uang dikirim. |
| `petugas` | `admin` (saat menimbang) | Peran berbeda: petugas menimbang di lokasi, admin memverifikasi di CMS. |
| `lokasi Livora` (mobile), `drop point` (web) | `tempat jemput` | Sesuai kenyataan: tidak ada layanan jemput. |
| `kamu` (mobile), `Anda` (web) | campur aduk | Nada bicara aplikasi dan website memang berbeda. |

Aturan tambahan:

- **Tidak ada emoji dan em dash** di semua teks yang dilihat pengguna. Emoji rendering-nya tidak konsisten di CMS dan Android lama. Em dash sering salah tampil dan membuat teks terasa tidak resmi. Tanda hubung biasa atau titik dua dipakai sebagai gantinya.
- **Minimum pencairan 100 koin**, setara Rp 10.000, berlaku untuk mode Saldo Rupiah maupun E-wallet.
- **Nominal rupiah selalu dihitung backend** dengan rumus `koin x 100`. Frontend hanya mengirim jumlah koin.
- Status di CMS memakai bahasa Indonesia: `Menunggu Verifikasi`, `Sedang Diproses`, `Diterima`, `Selesai`, `Gagal`.
- Label mode demo memakai `Uji Coba`, bukan `SIMULASI`, dan tidak menjanjikan pencairan uang nyata.

### FAQ layanan jemput sampah

Pertanyaan "Apakah ada layanan jemput sampah?" **sengaja dipertahankan** di homepage dengan jawaban tegas bahwa Livora tidak menjemput sampah; member datang ke lokasi Livora. Menampilkan pertanyaan ini lebih efektif menghilangkan salah paham daripada menyembunyikannya, karena pertanyaan ini memang sering muncul.

## 2.4c Halaman Panduan Aplikasi

Berkas: `web/src/pages/Panduan.jsx`, route `/panduan`, ditautkan dari Navbar dan Footer.

Alasan halaman ini dibuat: website publik tidak bisa dipakai mendaftar, sehingga pengunjung baru bingung harus mulai dari mana. Halaman panduan menjawab urutan yang benar secara eksplisit.

Enam seksi:

1. Unduh aplikasi Android (APK).
2. Daftar akun dan menjadi member.
3. Setor sampah di lokasi Livora.
4. Tukar koin menjadi hadiah atau saldo.
5. Ambil hadiah fisik dengan QR Pengambilan Hadiah.
6. FAQ.

Poin penting yang dinyatakan gamblang: pendaftaran hanya lewat aplikasi Android, bukan lewat website. Website hanya menampilkan informasi dan panduan. Hanya akun member yang bisa menyetor sampah dan menukar reward.

## 2.5 Perbaikan artikel

Artikel perlu memiliki:

- Kategori.
- Judul yang jelas.
- Gambar.
- Tanggal publikasi.
- Penulis.
- Artikel terkait.
- Search.
- Share link.
- Reading time jika diperlukan.
- Tampilan typography yang nyaman.

Konten artikel harus disanitasi agar tidak menjadi XSS ketika admin memasukkan HTML atau format rich text.

## 2.6 Perbaikan form kontak

Form kontak wajib memiliki:

- Validasi nama.
- Validasi email.
- Validasi pesan.
- Loading state.
- Success state.
- Error state.
- Rate limit.
- Pesan konfirmasi setelah berhasil dikirim.

Contoh pesan sukses:

> Pesan berhasil dikirim. Tim Livora akan menghubungi kamu jika diperlukan.

## 2.7 SEO

SEO tetap bermanfaat walaupun web deploy di Vercel, backend di Render, dan database di Aiven.

Yang perlu ditambahkan:

- Title unik setiap halaman.
- Meta description.
- Open Graph image.
- URL artikel yang bersih.
- sitemap.xml.
- robots.txt.
- Heading HTML yang benar.
- Alt text semua gambar.
- Canonical URL.
- Schema markup untuk artikel jika diperlukan.
- Google Search Console.

Halaman yang boleh diindeks:

/
 /artikel
/artikel/{slug}
/katalog-sampah
/tentang
/kontak

Halaman yang tidak perlu diindeks:

/admin
/admin/login

## 2.8 Performance dan responsive

Perlu diuji pada:

- Mobile 360-390 px.
- Tablet 768 px.
- Laptop 1366 px.
- Desktop besar.

Perbaikan:

- Lazy loading gambar.
- Optimasi gambar.
- Code splitting.
- Caching artikel dan katalog.
- Skeleton loading.
- Error boundary.
- Halaman 404.
- Fallback jika backend tidak merespons.
- Jangan membuat halaman kosong ketika API gagal.

---

# 3. CMS Admin

## 3.1 Fungsi utama

CMS digunakan untuk:

- Melihat dashboard.
- Memverifikasi setoran.
- Memproses reward.
- Mengelola kategori sampah.
- Mengelola jenis sampah.
- Mengelola nilai tukar.
- Mengelola katalog reward.
- Mengelola artikel.
- Mengelola kuis.
- Mengelola misi.
- Melihat pengguna.
- Membaca pesan kontak.

## 3.2 Role admin

Tidak perlu RBAC kompleks. Cukup dua role:

### Admin

Memiliki akses penuh:

- Dashboard.
- Verifikasi setoran.
- Verifikasi reward.
- Kelola user.
- Kelola kategori dan jenis sampah.
- Kelola nilai tukar.
- Kelola reward.
- Kelola artikel.
- Kelola kuis dan misi.
- Kelola pengaturan.
- Melihat audit log.

### Operator

Fokus pada operasional harian:

- Melihat setoran.
- Membuat setoran.
- Menerbitkan QR.
- Menyelesaikan atau membatalkan setoran.
- Melihat dan memproses reward.
- Menerbitkan QR reward.
- Menandai reward selesai atau gagal.
- Membaca pesan kontak.

Operator tidak boleh:

- Mengubah nilai tukar.
- Mengubah role user.
- Menghapus user.
- Mengubah konfigurasi sistem.
- Mengubah pengaturan payout.
- Menghapus data penting.
- Mengubah audit log.

Jika saat ini hanya satu orang yang mengelola sistem, role admin saja sudah cukup. Role operator disiapkan untuk kebutuhan berikutnya.

---

## 3.3 Struktur menu CMS

Menu yang berjalan sekarang, sesuai `web/src/components/layout/AdminLayout.jsx`:

```text
Dashboard

Verifikasi
├── Verifikasi Setor Sampah
└── Verifikasi Tukar Reward

Konten & Edukasi
├── Artikel
├── Kuis Harian
└── Misi Member

Master Data
├── Kategori Sampah
├── Jenis Sampah
├── Nilai Tukar Koin
└── Katalog Reward

Komunikasi & Sistem
├── Pesan Kontak
├── Pengguna / Member
├── Tanpa menu log (lihat catatan di bawah)
└── Profil Admin
```

Perbaikan istilah yang sudah diterapkan:

```text
Tukar Sampah    -> Verifikasi Setor Sampah
Tukar Reward    -> Verifikasi Tukar Reward
Misi Member     -> tetap Misi Member
Pengguna        -> Pengguna / Member
```

Menu **Log Aktivitas** sempat dibuat lalu dihapus kembali. Alasan pertimbangannya: verifikasi setoran dan penukaran reward memang memindahkan koin milik member, jadi jejak audit tetap dibutuhkan. Namun halaman log penuh di panel admin ternyata duplikatif, karena setiap halaman verifikasi sudah menampilkan riwayat transaksinya sendiri. Jejak audit kini disimpan di tabel `audit_logs` lewat `AuditLogService` dan middleware `audit.admin`, lalu ditelusuri langsung dari database bila terjadi sengketa saldo. Dengan begitu tidak ada halaman baru yang menampilkan data aktivitas semua admin ke layar.

## 3.3b Jejak audit tanpa halaman log

Halaman Log Aktivitas sempat dibuat lalu dihapus. Yang dipertahankan adalah
lapisan pencatatnya:

- `app/Services/AuditLogService.php` menulis ke tabel `audit_logs`.
- Middleware `audit.admin` (alias terdaftar di `bootstrap/app.php`) mencatat
  setiap permintaan POST, PUT, PATCH, dan DELETE pada area admin.
- `AuthController` mencatat login berhasil, login gagal, login diblokir,
  captcha salah, logout, ganti kata sandi, dan reset kata sandi.
- `WalletObserver` mencatat setiap perubahan saldo koin.

Aturan yang disengaja pada pencatat:

- `catat()` tidak pernah melempar exception. Kegagalan menulis log hanya
  dicatat ke file log aplikasi, sehingga aksi utama member atau admin tidak
  ikut gagal karena masalah pencatatan.
- Data sensitif disamarkan sebelum disimpan: kata sandi, token, secret, dan
  kunci API menjadi `[disamarkan]`; email menjadi `a****@domain`; nomor
  telepon menjadi `********7890`.
- Kedalaman metadata dibatasi empat tingkat dan panjang teks dipotong, supaya
  tabel log tidak membengkak oleh payload besar.

Cara membaca jejaknya: buka tabel `audit_logs` lewat klien database. Filter
berdasarkan `created_at`, `actor_username`, atau `event`. Tidak ada endpoint
API maupun halaman baru yang menampilkan seluruh aktivitas admin, sehingga
permukaan data sensitif tetap kecil.

## 3.4 Dashboard CMS

Dashboard harus berorientasi pada pekerjaan.

Tampilkan:

- Setoran menunggu konfirmasi.
- Reward menunggu proses.
- Pesan belum dibaca.
- Reward hampir kedaluwarsa.
- Reward dengan stok menipis.
- Total pengguna.
- Total setoran.
- Total koin.
- Total sampah terkumpul.
- Aktivitas admin terbaru.

Badge notifikasi harus mengarahkan admin ke halaman yang sesuai. Jangan membuat satu badge gabungan mengarah hanya ke halaman setoran jika isinya juga mencakup reward dan pesan.

## 3.5 Alur verifikasi setoran

Operator/Admin memilih user
↓
Memilih jenis sampah
↓
Mengisi berat/jumlah
↓
Sistem menghitung koin
↓
Admin melihat ringkasan
↓
Transaksi dibuat
↓
QR diterbitkan
↓
User scan QR
↓
User konfirmasi
↓
Koin masuk ke wallet

Ringkasan sebelum disimpan:

Nama user
Jenis sampah
Jumlah
Satuan
Nilai tukar
Total koin
Catatan

Validasi:

- Jumlah lebih besar dari nol.
- Jenis sampah aktif.
- Satuan berasal dari master data.
- User memiliki role member.
- Total koin dihitung backend.
- Transaksi selesai tidak dapat diproses ulang.
- Pembatalan membutuhkan alasan.

## 3.6 Alur verifikasi reward

### Reward fisik

User menukar koin
↓
Koin ditahan
↓
Admin melihat klaim
↓
Admin menerbitkan QR pengambilan
↓
User scan QR
↓
Koin dipotong permanen
↓
Reward selesai

### Reward digital simulasi

User mengajukan pencairan
↓
Koin ditahan
↓
Admin memproses
↓
Admin menyelesaikan simulasi
↓
Saldo simulasi bertambah
↓
Koin dipotong permanen

CMS harus menampilkan:

- User.
- Reward.
- Jumlah koin.
- Koin ditahan.
- Status.
- Nomor tujuan yang dimasking.
- Waktu pengajuan.
- Waktu selesai.
- Alasan gagal.
- Riwayat perubahan.
- Provider ID jika menggunakan payout.

## 3.7 Tabel dan detail data

Semua tabel penting perlu memiliki:

- Search.
- Filter status.
- Filter tanggal.
- Sorting.
- Pagination.
- Total data.
- Empty state.
- Loading state.
- Error state.
- Detail transaksi.
- Action yang jelas.
- Konfirmasi destructive action.

Pada detail transaksi, tampilkan timeline:

Dibuat
↓
Diproses
↓
QR diterbitkan
↓
Dikonfirmasi
↓
Selesai

## 3.8 Master data

### Jenis sampah

Field:

- Nama.
- Kategori.
- Satuan.
- Nilai tukar.
- Deskripsi.
- Gambar.
- Status aktif.

### Nilai tukar

Saat mengubah nilai tukar, tampilkan:

Nilai lama
Nilai baru
Dampak terhadap transaksi baru

Transaksi lama tidak boleh berubah.

### Reward

Field:

- Nama.
- Jenis.
- Harga koin.
- Nilai rupiah.
- Stok.
- Gambar.
- Status aktif.
- Deskripsi.
- Cara pengambilan.

## 3.9 UI, layout, dan warna CMS

Layout CMS saat ini sudah cukup baik dan tidak perlu dirombak total.

Pertahankan:

- Sidebar.
- Topbar.
- Group menu.
- Badge antrean.
- KPI card.
- Quick action.
- Data table.
- Modal konfirmasi.
- Warna hijau Livora.

Perbaikan:

- Gunakan istilah operasional yang jelas.
- Buat dashboard lebih task-oriented.
- Gunakan sticky table header untuk tabel panjang.
- Pastikan topbar tetap mudah diakses.
- Kurangi inline styling.
- Gunakan design token.
- Standarkan button, badge, modal, form, dan spacing.
- Pastikan layout tablet tidak rusak.

Warna:

Hijau tua : sidebar dan brand
Hijau     : tombol utama dan sukses
Kuning    : koin dan reward
Oranye    : pending/peringatan
Merah     : batal/gagal/hapus
Biru      : informasi

Status harus memakai icon dan teks, bukan warna saja.

---

# 4. Stabilitas dan keamanan

## Web publik

- API error harus memiliki fallback.
- Form kontak memakai rate limit.
- Upload dan konten artikel divalidasi.
- Secret tidak boleh berada di frontend.
- Admin route tidak boleh hanya disembunyikan dari UI.
- CORS harus dibatasi.
- Production tidak boleh menampilkan debug error.
- Artikel HTML harus disanitasi.

## CMS

- Semua endpoint admin memakai authorization backend.
- Role operator tidak boleh mengakses fitur sensitif.
- Aksi saldo dan reward harus idempotent.
- Tombol tidak boleh memproses request dua kali.
- Perubahan admin masuk audit log.
- Refund dan pembatalan membutuhkan alasan.
- Perubahan stok dan kurs perlu validasi.
- Session admin memiliki timeout.
- Logout mencabut token.
- ID transaksi tidak boleh menjadi satu-satunya pengaman.

---

# 5. Prioritas pengerjaan

## P0, Wajib

### Web publik

- Perjelas homepage dan CTA.
- Pastikan direct drop-off dijelaskan.
- Hilangkan istilah jemput/pengambilan sampah.
- Perbaiki loading/error state.
- Pastikan form kontak stabil.
- Tambahkan SEO dasar.
- Pastikan responsive.

### CMS

- Perjelas alur verifikasi setoran.
- Perjelas alur reward.
- Pastikan perhitungan koin benar.
- Cegah double-submit.
- Pastikan status transaksi konsisten.
- Terapkan role admin dan operator.
- Tambahkan audit log untuk aksi penting.

## P1, Penting

### Web publik

- Open Graph.
- Sitemap.
- Robots.txt.
- Optimasi gambar.
- Code splitting.
- Artikel terkait.
- Search artikel.
- Google Search Console.

### CMS

- Filter tanggal dan sorting.
- Detail transaksi dengan timeline.
- Dashboard task-oriented.
- Sticky table header.
- Standardisasi design token.
- Permission operator.
- Error dan empty state yang konsisten.

## P2, Tambahan

### Web publik

- FAQ.
- Share artikel.
- Statistik dampak real-time.
- Schema markup artikel.
- PWA jika dibutuhkan.

### CMS

- Export laporan.
- Activity timeline lengkap.
- Notifikasi internal.
- Approval tambahan untuk tindakan sensitif jika skala bertambah.

---

# 6. Acceptance criteria

## Web publik dianggap selesai jika:

- User memahami Livora dalam beberapa detik.
- User memahami cara setor sampah.
- User memahami bahwa Livora menggunakan direct drop-off.
- User dapat menemukan katalog sampah.
- User dapat membaca artikel dengan nyaman.
- User dapat mengirim pesan kontak.
- CTA download aplikasi jelas.
- Semua halaman responsive.
- SEO dasar tersedia.
- Halaman tidak kosong ketika API gagal.
- Admin route tidak terindeks Google.

## CMS dianggap selesai jika:

- Admin/operator dapat memproses setoran tanpa kebingungan.
- Koin dihitung backend dengan benar.
- QR setor dapat diterbitkan.
- QR expired ditolak.
- Reward dapat diproses dan dibatalkan.
- Koin dan stok tidak dapat terduplikasi.
- Status transaksi konsisten.
- Role operator tidak dapat mengubah konfigurasi sensitif.
- Semua aksi penting tercatat.
- Tabel dapat dicari, difilter, dan dipaginasi.
- Layout nyaman di desktop dan tablet.
- Error selalu memiliki pesan yang jelas.

## Kesimpulan akhir

Web publik dan CMS tidak perlu menambah banyak fitur besar.

Fokus akhirnya adalah:

Web publik:
Memahami Livora → memahami cara setor → tertarik memakai aplikasi

CMS:
Verifikasi setoran → koin benar → proses reward → semua tercatat

Dengan fokus tersebut, Livora akan lebih mudah digunakan, lebih terstruktur, lebih stabil, dan lebih mudah dikembangkan oleh agent AI.

---

## 7. Audit konsistensi reward

Sistem wajib membedakan tipe reward berikut:

- `barang`: hadiah fisik. Koin ditahan sampai member mengambil barang dan memindai QR Pengambilan Hadiah.
- `voucher`: voucher digital. Diproses sebagai reward digital dan tidak memakai QR pengambilan fisik.
- `saldo_digital`: saldo digital. Kini terhubung ke pencairan nyata lewat Xendit, bukan simulasi tanpa uang.
- Payout nyata: sudah aktif memakai Xendit Payouts v3.

Label UI dan CMS wajib memakai `Hadiah Fisik`, `Voucher Digital`, dan `Saldo Digital`. Jangan memakai label umum `Digital` karena voucher dan saldo memiliki alur berbeda. Kata `Simulasi` sudah dihapus dari label `Saldo Digital` karena alur ini sekarang benar-benar mengirim uang. Untuk mode demo, label yang dipakai adalah `Uji Coba`.

Midtrans tidak digunakan. Midtrans adalah kanal menerima pembayaran, bukan pengirim dana, sehingga tidak pernah cocok untuk menukar koin menjadi saldo. Payout sekarang memakai Xendit Payouts v3.

Pengalaman member saat menukar koin:

```text
Member memilih reward atau pencairan
→ koin ditahan (hold), saldo belum dipotong
→ admin memverifikasi
→ pencairan diproses lewat Xendit
→ SUCCEEDED: koin dipotong permanen, struk tersedia
→ gagal: koin dikembalikan penuh
```

Pemisahan peran yang tampil di CMS:

```text
petugas : menginput jenis dan berat sampah di lokasi Livora
admin   : memverifikasi setoran, penukaran reward, dan pencairan
```

Acceptance criteria:

- Reward fisik hanya dapat diselesaikan melalui QR pengambilan.
- Voucher digital tidak memerlukan QR pengambilan fisik.
- Saldo simulasi tidak memanggil provider payout nyata.
- Nomor tujuan digital selalu dimasking.
- Web publik tidak mengklaim payout uang nyata jika fitur tersebut belum aktif.

## 8. Acceptance criteria tambahan untuk operator

- Pembatasan role operator berlaku di backend API, bukan hanya di menu frontend.
- Operator dapat mengerjakan operasi setor dan reward rutin.
- Operator tidak dapat mengubah nilai tukar, role, saldo, konfigurasi payout, atau audit log.
- Refund atau tindakan finansial sensitif memerlukan admin.
- Semua aksi operator tercatat dalam audit log.

## 9. Catatan SEO React/Vite

Karena web menggunakan React/Vite client-side rendering, metadata dan konten halaman artikel harus diuji agar dapat dibaca crawler. Jika metadata dinamis tidak terbaca, gunakan prerendering/static generation atau solusi SSR untuk halaman publik. Admin dan endpoint API tidak perlu diindeks.
