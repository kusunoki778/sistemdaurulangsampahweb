// Tidak pakai useState di halaman ini (Navbar dan Footer dirender oleh App)
import {
  Smartphone,
  QrCode,
  Coins,
  Gift,
  CheckCircle,
  AlertCircle,
  Download,
  ArrowRight,
  HelpCircle,
  Shield,
  MapPin,
  Recycle,
  BookOpen,
  Mail,
  MessageCircle,
  User,
} from 'lucide-react';
/**
 * Halaman Panduan Aplikasi Mobile Livora
 * Lengkap: unduh APK, daftar akun, alur setor, tukar koin, ambil hadiah, FAQ
 */

const stepsSetor = [
  {
    nomor: 1,
    ikon: <Recycle size={22} />,
    judul: 'Kumpulkan & Pilah Sampah',
    detail: 'Kumpulkan plastik, kardus, logam, kaca, dan minyak jelantah. Bersihkan dan pisahkan per jenis.',
  },
  {
    nomor: 2,
    ikon: <MapPin size={22} />,
    judul: 'Datang ke Lokasi Livora',
    detail: 'Bawa sampah ke Livora Green Center, Jl. Kebon Jeruk No. 88, Jakarta Barat. Buka Senin-Sabtu 08.00-17.00.',
  },
  {
    nomor: 3,
    ikon: <QrCode size={22} />,
    judul: 'Petugas Timbang & Buat QR',
    detail: 'Petugas menimbang sampahmu lalu membuat QR setoran. Pindai QR itu pakai aplikasi Livora.',
  },
  {
    nomor: 4,
    ikon: <CheckCircle size={22} />,
    judul: 'Konfirmasi & Dapat Koin',
    detail: 'Tekan Konfirmasi di aplikasi. Koin masuk ke saldo koinmu setelah petugas menyetujui.',
  },
];

const stepsTukar = [
  {
    nomor: 1,
    ikon: <Coins size={22} />,
    judul: 'Buka Halaman Reward',
    detail: 'Di aplikasi, buka tab Reward. Lihat saldo koin tersedia dan katalog hadiah.',
  },
  {
    nomor: 2,
    ikon: <Gift size={22} />,
    judul: 'Pilih Hadiah',
    detail: 'Hadiah fisik (tumbler, totebag, bibit) atau Saldo Digital (kirim ke e-wallet).',
  },
  {
    nomor: 3,
    ikon: <Smartphone size={22} />,
    judul: 'Ajukan Penukaran',
    detail: 'Hadiah fisik: tekan Tukar Reward, tampilkan kode ke petugas. Saldo Digital: isi e-wallet tujuan, nominal minimal 100 koin (Rp 10.000), kirim via Xendit.',
  },
  {
    nomor: 4,
    ikon: <CheckCircle size={22} />,
    judul: 'Ambil / Terima',
    detail: 'Hadiah fisik: tunjukkan kode ke petugas di lokasi Livora, pindai QR petugas. Saldo Digital: tunggu pencairan Xendit (1 sampai 3 menit), koin dipotong otomatis.',
  },
];

const faqs = [
  {
    q: 'Berapa minimal setor sampah?',
    a: 'Minimal 5 kg untuk sampah anorganik atau 3 liter untuk minyak jelantah.',
  },
  {
    q: 'Kapan koin masuk ke saldo?',
    a: 'Setelah petugas menyetujui setoran di aplikasi (biasanya beberapa menit setelah kamu konfirmasi QR).',
  },
  {
    q: 'Apa itu Saldo Rupiah dan bedanya dengan e-wallet?',
    a: 'Saldo Rupiah = uang di dalam aplikasi Livora (bisa dipakai beli hadiah lain). E-wallet = uang dikirim ke DANA/OVO/ShopeePay lewat Xendit.',
  },
  {
    q: 'Berapa minimal pencairan ke e-wallet?',
    a: 'Minimal 100 koin = Rp 10.000. Kurs tetap: 1 koin = Rp 100.',
  },
  {
    q: 'Apakah ada aplikasi iOS?',
    a: 'Saat ini hanya tersedia APK Android. Unduh via tombol "Unduh Aplikasi" di website ini.',
  },
  {
    q: 'Bagaimana cara klaim hadiah login 7 hari?',
    a: 'Buka tab Pengaturan → Hadiah Login 7 Hari → tekan "Klaim Hari Ini" setiap hari berturut-turut.',
  },
  {
    q: 'Apa yang dilakukan jika QR setoran kadaluwarsa?',
    a: 'Minta petugas membuat QR baru. QR berlaku 5 menit setelah diterbitkan.',
  },
];

export default function Panduan({ onNavigate }) {
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div style={{ backgroundColor: '#ffffff' }}>
      <main style={{ paddingTop: '24px', paddingBottom: '64px' }}>
        <div className="container">
          {/* Hero */}
          <section
            id="hero"
            className="reveal"
            style={{
              backgroundColor: '#F3F5F2',
              padding: '56px 24px',
              borderRadius: '20px',
              marginBottom: '48px',
              textAlign: 'center',
            }}
          >
            <div style={{ maxWidth: '720px', margin: '0 auto' }}>
              <div
                style={{
                  width: '72px',
                  height: '72px',
                  borderRadius: '18px',
                  backgroundColor: '#2E7D32',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 20px',
                  color: '#ffffff',
                  fontSize: '2rem',
                  fontWeight: '800',
                }}
              >
                <HelpCircle size={36} />
              </div>
              <h1 style={{ fontSize: '2.2rem', fontWeight: '800', color: '#17291A', marginBottom: '12px', lineHeight: 1.2 }}>
                Panduan Pakai Aplikasi Livora
              </h1>
              <p style={{ fontSize: '1.1rem', color: '#3C4A3E', lineHeight: 1.7, marginBottom: '24px' }}>
                Semua yang perlu kamu tahu: unduh APK, daftar akun, setor sampah, tukar koin, ambil hadiah, dan pertanyaan umum.
              </p>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={(e) => {
                e.preventDefault();
                const a = document.createElement('a');
                a.href = 'https://github.com/kusunoki778/sistemdaurulangsampahmobile/releases/latest/download/Livora-arm64.apk';
                                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
              }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '14px 28px',
                    backgroundColor: '#2E7D32',
                    color: '#ffffff',
                    fontWeight: '700',
                    fontSize: '1rem',
                    borderRadius: '12px',
                    border: 'none',
                    cursor: 'pointer',
                    boxShadow: '0 4px 14px rgba(46, 125, 50, 0.3)',
                  }}
                >
                  <Download size={20} /> Unduh APK Android
                </button>
                <button
                  type="button"
                  onClick={() => scrollTo('daftar')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '14px 28px',
                    backgroundColor: '#ffffff',
                    color: '#2E7D32',
                    fontWeight: '700',
                    fontSize: '1rem',
                    borderRadius: '12px',
                    border: '2px solid #2E7D32',
                    cursor: 'pointer',
                  }}
                >
                  Mulai Daftar <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </section>

          {/* Cepat Navigasi */}
          <section className="reveal" style={{ marginBottom: '48px' }}>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '32px' }}>
              {[
                { id: 'unduh', label: 'Unduh APK', ikon: <Smartphone size={18} /> },
                { id: 'daftar', label: 'Daftar Akun', ikon: <Shield size={18} /> },
                { id: 'setor', label: 'Setor Sampah', ikon: <QrCode size={18} /> },
                { id: 'tukar', label: 'Tukar Koin', ikon: <Coins size={18} /> },
                { id: 'ambil', label: 'Ambil Hadiah', ikon: <Gift size={18} /> },
                { id: 'faq', label: 'FAQ', ikon: <HelpCircle size={18} /> },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollTo(item.id)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 18px',
                    backgroundColor: '#F3F5F2',
                    color: '#3C4A3E',
                    fontWeight: '600',
                    fontSize: '0.9rem',
                    borderRadius: '999px',
                    border: '1px solid #E4EAE3',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseOver={(e) => { e.currentTarget.style.backgroundColor = '#E8F0E8'; e.currentTarget.style.borderColor = '#2E7D32'; }}
                  onMouseOut={(e) => { e.currentTarget.style.backgroundColor = '#F3F5F2'; e.currentTarget.style.borderColor = '#E4EAE3'; }}
                >
                  {item.ikon} {item.label}
                </button>
              ))}
            </div>
          </section>

          {/* 1. Unduh APK */}
          <section id="unduh" className="reveal" style={{ marginBottom: '56px' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: '800', color: '#17291A', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Smartphone size={26} color="#2E7D32" /> 1. Unduh & Pasang APK
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px', alignItems: 'start' }}>
              <div>
                <div style={{ backgroundColor: '#F3F5F2', borderRadius: '16px', padding: '24px', border: '1px solid #E4EAE3' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#17291A', marginBottom: '16px' }}>Langkah Cepat</h3>
                  <ol style={{ paddingLeft: '20px', color: '#3C4A3E', lineHeight: 2, fontSize: '1rem' }}>
                    <li>Buka website ini di ponsel Android.</li>
                    <li>Tekan tombol <strong>Unduh Aplikasi</strong> di navbar atau di atas.</li>
                    <li>File APK akan langsung terunduh.</li>
                    <li>Buka file, izinkan "Instal dari sumber tidak dikenal" jika diminta.</li>
                    <li>Pasang, buka aplikasi Livora.</li>
                  </ol>
                </div>
                <div style={{ marginTop: '16px', padding: '16px', backgroundColor: '#FEF3E2', borderRadius: '12px', border: '1px solid #FDE68A', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <AlertCircle size={20} color="#F59E0B" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <strong style={{ color: '#92400E' }}>Catatan:</strong>
                    <span style={{ color: '#78350F', display: 'block', marginTop: '4px' }}>APK hanya untuk Android. Belum tersedia di App Store iOS. Pastikan Android 7.0 (Nougat) atau lebih baru.</span>
                  </div>
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <button
                  type="button"
                  onClick={(e) => {
                e.preventDefault();
                const a = document.createElement('a');
                a.href = 'https://github.com/kusunoki778/sistemdaurulangsampahmobile/releases/latest/download/Livora-arm64.apk';
                                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
              }}
                  style={{
                    display: 'inline-flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '32px 24px',
                    backgroundColor: '#2E7D32',
                    color: '#ffffff',
                    fontWeight: '700',
                    fontSize: '1.1rem',
                    borderRadius: '16px',
                    border: 'none',
                    cursor: 'pointer',
                    boxShadow: '0 8px 24px rgba(46, 125, 50, 0.3)',
                    minWidth: '280px',
                  }}
                >
                  <Download size={36} />
                  <span>Unduh APK Livora</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: '500', opacity: 0.9 }}>~25,6 MB, arm64, sudah ditandatangani</span>
                </button>
                <p style={{ marginTop: '16px', color: '#5C6B5F', fontSize: '0.9rem' }}>Atau buka <a href="https://github.com/kusunoki778/sistemdaurulangsampahmobile/releases/latest/download/Livora-arm64.apk" target="_blank" rel="noopener noreferrer" style={{ color: '#2E7D32', fontWeight: '600' }}>tautan unduhan ini</a> di browser ponsel.</p>
              </div>
            </div>
          </section>

          {/* 2. Daftar Akun */}
          <section id="daftar" className="reveal" style={{ marginBottom: '56px' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: '800', color: '#17291A', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Shield size={26} color="#2E7D32" /> 2. Daftar Akun Baru
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
              {[
                { ikon: <BookOpen size={24} color="#2E7D32" />, judul: 'Buka Aplikasi & Pilih Daftar', detail: 'Di layar awal, tekan "Daftar Akun Baru".' },
                { ikon: <Mail size={24} color="#2E7D32" />, judul: 'Isi Email & Kata Sandi', detail: 'Gunakan email aktif. Kata sandi minimal 8 karakter.' },
                { ikon: <User size={24} color="#2E7D32" />, judul: 'Lengkapi Profil', detail: 'Nama lengkap, nomor HP (WA), alamat. Data dipakai untuk verifikasi setoran.' },
                { ikon: <CheckCircle size={24} color="#2E7D32" />, judul: 'Akun Langsung Aktif', detail: 'Setelah daftar, akunmu langsung menjadi member. Masuk lagi kapan saja dengan email dan kata sandi yang sama.' },
              ].map((item, i) => (
                <div key={i} style={{ backgroundColor: '#F3F5F2', borderRadius: '16px', padding: '24px', border: '1px solid #E4EAE3', display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                  <div style={{ width: '56px', height: '56px', borderRadius: '14px', backgroundColor: '#E8F5E9', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{item.ikon}</div>
                  <div>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: '#17291A', marginBottom: '6px' }}>{item.judul}</h3>
                    <p style={{ color: '#3C4A3E', lineHeight: 1.6 }}>{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: '24px', padding: '20px', backgroundColor: '#E8F5E9', borderRadius: '12px', border: '1px solid #C8E6C9', display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
              <CheckCircle size={22} color="#2E7D32" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong style={{ color: '#1B5E20' }}>Mengunduh aplikasi dan mendaftar berarti kamu sudah jadi member Livora.</strong>
                <p style={{ margin: '6px 0 0', color: '#2E7D32', lineHeight: 1.7 }}>
                  Tidak ada pendaftaran terpisah. Unduh APK, buat akun di dalam aplikasi,
                  dan status member langsung aktif. Hanya akun member yang bisa menyetor
                  sampah dan menukar reward. Pendaftaran dilakukan di aplikasi Android,
                  bukan di website ini. Website hanya menampilkan informasi dan panduan.
                </p>
              </div>
            </div>
          </section>

          {/* 3. Alur Setor Sampah */}
          <section id="setor" className="reveal" style={{ marginBottom: '56px' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: '800', color: '#17291A', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <QrCode size={26} color="#2E7D32" /> 3. Setor Sampah & Dapat Koin
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
              {stepsSetor.map((step) => (
                <div key={step.nomor} style={{ position: 'relative', padding: '24px', backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #E4EAE3' }}>
                  <div style={{ position: 'absolute', top: '-12px', left: '20px', width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#2E7D32', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '0.9rem' }}>
                    {step.nomor}
                  </div>
                  <div style={{ marginTop: '8px', display: 'flex', gap: '14px' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: '#E8F5E9', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{step.ikon}</div>
                    <div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#17291A', marginBottom: '6px' }}>{step.judul}</h3>
                      <p style={{ color: '#3C4A3E', lineHeight: 1.6 }}>{step.detail}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: '24px', padding: '20px', backgroundColor: '#E8F5E9', borderRadius: '12px', border: '1px solid #C8E6C9', display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
              <CheckCircle size={22} color="#2E7D32" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong style={{ color: '#1B5E20' }}>Tips:</strong>
                <ul style={{ margin: '8px 0 0 20px', color: '#2E7D32', lineHeight: 1.8 }}>
                  <li>Bawa sampah sudah terpilah per jenis (plastik, kardus, logam, kaca, minyak).</li>
                  <li>Minimal setor: 5 kg anorganik atau 3 liter minyak jelantah.</li>
                  <li>QR berlaku 5 menit. Jika kadaluwarsa, minta petugas buat QR baru.</li>
                  <li>Koin masuk otomatis setelah petugas menyetujui di aplikasi.</li>
                </ul>
              </div>
            </div>
          </section>

          {/* 4. Tukar Koin */}
          <section id="tukar" className="reveal" style={{ marginBottom: '56px' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: '800', color: '#17291A', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Coins size={26} color="#2E7D32" /> 4. Tukar Koin Jadi Hadiah / Saldo
            </h2>
            <div style={{ marginBottom: '24px', padding: '20px', backgroundColor: '#F3F5F2', borderRadius: '12px', border: '1px solid #E4EAE3' }}>
              <p style={{ color: '#3C4A3E', lineHeight: 1.7, margin: 0 }}>
                <strong>Kurs tetap:</strong> 1 koin = Rp 100. Minimal tukar Saldo Rupiah (dompet internal) dan E-wallet sama-sama <strong>100 koin = Rp 10.000</strong>.
              </p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
              {stepsTukar.map((step) => (
                <div key={step.nomor} style={{ position: 'relative', padding: '24px', backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #E4EAE3' }}>
                  <div style={{ position: 'absolute', top: '-12px', left: '20px', width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#2E7D32', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '0.9rem' }}>
                    {step.nomor}
                  </div>
                  <div style={{ marginTop: '8px', display: 'flex', gap: '14px' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: '#E8F5E9', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{step.ikon}</div>
                    <div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#17291A', marginBottom: '6px' }}>{step.judul}</h3>
                      <p style={{ color: '#3C4A3E', lineHeight: 1.6 }}>{step.detail}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: '24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
              <div style={{ padding: '20px', backgroundColor: '#E8F5E9', borderRadius: '12px', border: '1px solid #C8E6C9' }}>
                <h4 style={{ fontSize: '1rem', fontWeight: '700', color: '#1B5E20', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Gift size={20} /> Hadiah Fisik
                </h4>
                <ul style={{ margin: 0, paddingLeft: '20px', color: '#2E7D32', lineHeight: 1.8 }}>
                  <li>Tumbler, totebag, bibit tanaman, dll.</li>
                  <li>Tampilkan kode klaim ke petugas di lokasi Livora.</li>
                  <li>Petugas cocokkan kode, tampilkan QR, kamu pindai QR.</li>
                </ul>
              </div>
              <div style={{ padding: '20px', backgroundColor: '#E3F2FD', borderRadius: '12px', border: '1px solid #BBDEFB' }}>
                <h4 style={{ fontSize: '1rem', fontWeight: '700', color: '#1565C0', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Smartphone size={20} /> Saldo Digital (E-wallet)
                </h4>
                <ul style={{ margin: 0, paddingLeft: '20px', color: '#1565C0', lineHeight: 1.8 }}>
                  <li>DANA, OVO, ShopeePay.</li>
                  <li>Isi nomor & nama pemilik akun e-wallet (satu kali saja).</li>
                  <li>Dikirim lewat Xendit. Koin ditahan dulu, dipotong setelah pencairan berhasil.</li>
                  <li>Kalau gagal, koin kembali utuh ke saldo.</li>
                </ul>
              </div>
            </div>
          </section>

          {/* 5. Ambil Hadiah */}
          <section id="ambil" className="reveal" style={{ marginBottom: '56px' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: '800', color: '#17291A', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Gift size={26} color="#2E7D32" /> 5. Ambil Hadiah Fisik di Lokasi
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
              {[
                { ikon: <QrCode size={24} color="#2E7D32" />, judul: 'Buka Kupon di Aplikasi', detail: 'Tab Reward → Riwayat → pilih hadiah yang status "Siap Diambil". Kode klaim besar ditampilkan.' },
                { ikon: <MapPin size={24} color="#2E7D32" />, judul: 'Datang ke Lokasi Livora', detail: 'Bawa HP (kode klaim) ke Livora Green Center, Jl. Kebon Jeruk No. 88, Jakarta Barat.' },
                { ikon: <Shield size={24} color="#2E7D32" />, judul: 'Tunjukkan Kode ke Petugas', detail: 'Petugas mencocokkan kode di sistem, lalu menampilkan QR pengambilan di layar petugas.' },
                { ikon: <CheckCircle size={24} color="#2E7D32" />, judul: 'Pindai QR Petugas', detail: 'Arahkan kamera aplikasi ke QR petugas. Hadiah terserah, koin sudah dipotong saat ajukan.' },
              ].map((item, i) => (
                <div key={i} style={{ backgroundColor: '#F3F5F2', borderRadius: '16px', padding: '24px', border: '1px solid #E4EAE3', display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                  <div style={{ width: '56px', height: '56px', borderRadius: '14px', backgroundColor: '#E8F5E9', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{item.ikon}</div>
                  <div>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: '#17291A', marginBottom: '6px' }}>{item.judul}</h3>
                    <p style={{ color: '#3C4A3E', lineHeight: 1.6 }}>{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 6. FAQ */}
          <section id="faq" className="reveal">
            <h2 style={{ fontSize: '1.6rem', fontWeight: '800', color: '#17291A', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <HelpCircle size={26} color="#2E7D32" /> 6. Pertanyaan Umum (FAQ)
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {faqs.map((item, i) => (
                <details
                  key={i}
                  style={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #E4EAE3',
                    borderRadius: '12px',
                    overflow: 'hidden',
                  }}
                >
                  <summary style={{ padding: '18px 20px', cursor: 'pointer', fontWeight: '600', color: '#17291A', fontSize: '1rem', listStyle: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    {item.q}
                    <HelpCircle size={20} color="#2E7D32" />
                  </summary>
                  <div style={{ padding: '0 20px 18px', color: '#3C4A3E', lineHeight: 1.7, borderTop: '1px solid #E4EAE3' }}>
                    {item.a}
                  </div>
                </details>
              ))}
            </div>

            {/* CTA akhir */}
            <div style={{ marginTop: '40px', textAlign: 'center', padding: '32px 20px', backgroundColor: '#F3F5F2', borderRadius: '16px', border: '1px solid #E4EAE3' }}>
              <h3 style={{ fontSize: '1.3rem', fontWeight: '700', color: '#17291A', marginBottom: '10px' }}>Masih punya pertanyaan?</h3>
              <p style={{ color: '#3C4A3E', marginBottom: '20px', maxWidth: '560px', marginLeft: 'auto', marginRight: 'auto' }}>
                Hubungi kami lewat email atau kirim pesan langsung di halaman Kontak. Tim Livora siap bantu.
              </p>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <a
                  href="/kontak"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('kontak');
                  }}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 24px', backgroundColor: '#2E7D32', color: '#ffffff', fontWeight: '700', borderRadius: '10px', textDecoration: 'none' }}
                >
                  <MessageCircle size={20} /> Buka Halaman Kontak
                </a>
                <a href="https://mail.google.com/mail/?view=cm&fs=1&to=livora.system@gmail.com" target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 24px', backgroundColor: '#ffffff', color: '#2E7D32', fontWeight: '700', borderRadius: '10px', textDecoration: 'none', border: '1.5px solid #C8E6C9' }}>
                  <Mail size={20} /> Email
                </a>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

// Mail & MessageCircle sudah di-import di atas