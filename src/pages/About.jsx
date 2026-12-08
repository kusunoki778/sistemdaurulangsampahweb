import { useState, useEffect } from 'react';
import {
  Sprout,
  Leaf,
  Eye,
  Target,
  Recycle,
  TriangleAlert,
  BookOpen,
  ChartColumn,
  Tag,
  Smartphone,
  Globe,
  CircleCheck,
  Wrench,
  Handshake,
  ArrowRight,
  Download,
  Info,
} from 'lucide-react';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import { formatNumber } from '../utils/helpers';
import { setHalamanMeta } from '../utils/pageMeta';
import { getPublicStatsApi } from '../api/stats';
import { getNilaiTukarApi } from '../api/waste';

const APK_URL = 'https://github.com/kusunoki778/sistemdaurulangsampahmobile/releases/latest/download/Livora-arm64.apk';

const overlineStyle = {
  fontSize: '0.7rem',
  fontWeight: '700',
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
  color: '#2E7D32',
  marginBottom: '12px',
};

const sectionTitleStyle = {
  fontSize: '2rem',
  fontWeight: '800',
  color: '#17291A',
  lineHeight: 1.25,
  letterSpacing: '-0.5px',
};

const bodyTextStyle = {
  fontSize: '0.95rem',
  color: '#76877A',
  lineHeight: 1.75,
  marginTop: '14px',
};

const tantanganList = [
  {
    no: '01',
    icon: <TriangleAlert size={20} />,
    title: 'Tumpukan Residu TPA Akibat Sampah Tercampur dan Kotor',
    text: 'Ketika sisa makanan basah dicampur dengan kardus atau botol plastik dalam satu kantong yang sama, terjadi degradasi anaerobik yang menghasilkan cairan lindi pekat. Akibatnya, material yang secara teknis dapat didaur ulang menjadi rusak secara fisik, mengeluarkan bau menyengat, dan ditolak oleh fasilitas sortir. Beban akhir jatuh kembali pada gunungan TPA regional seperti Bantar Gebang, Sarimulut, maupun Piyungan.',
  },
  {
    no: '02',
    icon: <BookOpen size={20} />,
    title: 'Kesenjangan Informasi: Niat Baik Tanpa Standar Pabrik',
    text: 'Riset perilaku menunjukkan sebagian besar masyarakat perkotaan memiliki dorongan moral untuk memilah sampah. Namun, petunjuk yang ada sering kali terlalu umum seperti sekadar membedakan komposisi organik dan anorganik. Pabrik pencacah plastik membutuhkan botol yang telah dipilah bersih, tanpa label, dan tanpa tutup. Ketidakcocokan pedoman presisi membuat upaya mandiri warga kerap sia-sia di mata pengepul.',
  },
];

const komposisiTpa = [
  { label: 'Organik Basah', value: 54, color: '#2E7D32' },
  { label: 'Anorganik Tercampur', value: 26, color: '#F9A825' },
  { label: 'Residu', value: 22, color: '#5C6B5F' },
];

const pilarList = [
  {
    no: 1,
    title: 'Edukasi yang Gampang Diikuti',
    desc: 'Panduan memilah mengikuti standar SNI dan kebutuhan nyata pasar daur ulang, jelas dan bisa langsung dipraktikkan di rumah.',
    footer: 'Panduan Terbuka',
    footerIcon: <BookOpen size={13} />,
  },
  {
    no: 2,
    title: 'Harga yang Transparan',
    desc: 'Nilai tukar tiap jenis sampah ditampilkan terbuka. Anda tahu perkiraan koin yang didapat sebelum datang ke drop point.',
    footer: 'Kalkulasi Jujur',
    footerIcon: <Tag size={13} />,
  },
  {
    no: 3,
    title: 'Pencatatan Lewat Aplikasi',
    desc: 'Aplikasi mobile mencatat setoran, koin, dan progres pemilahan Anda setiap hari.',
    footer: 'Alat Bantu Harian',
    footerIcon: <Smartphone size={13} />,
  },
];

const kanalList = [
  {
    type: 'web',
    badge: 'Kanal 1',
    badgeIcon: <Globe size={13} />,
    meta: 'Akses Publik Tanpa Login',
    title: 'Website Publik Livora',
    desc: 'Terbuka untuk siapa saja; pelajar, pengurus RT/RW, sampai komunitas lingkungan. Tanpa perlu login.',
    role: 'Peran: Belajar & Cek Nilai Tukar',
    features: [
      {
        title: 'Direktori Katalog Sampah',
        desc: 'Jenis plastik, kertas, kaca, dan logam yang diterima beserta ketentuannya.',
      },
      {
        title: 'Kalkulasi Nilai Publik',
        desc: 'Hitung sendiri perkiraan koin dari berat sampah sebelum setor.',
      },
      {
        title: 'Artikel & Riset Komparatif',
        desc: 'Panduan memilah di rumah dan informasi seputar daur ulang.',
      },
      {
        title: 'Kanal Komunitas',
        desc: 'Untuk bank sampah mandiri, sekolah, dan komunitas lokal.',
      },
    ],
  },
  {
    type: 'mobile',
    badge: 'Aplikasi Seluler',
    badgeIcon: <Smartphone size={13} />,
    meta: 'Android (APK)',
    title: 'Aplikasi Mobile Livora',
    desc: 'Catat setoran sampah Anda setiap kali datang ke drop point Livora.',
    role: 'Peran: Catat Setoran & Tukar Koin',
    features: [
      {
        title: 'Verifikasi Timbangan Digital',
        desc: 'Pindai QR di timbangan drop point, berat sampah langsung tercatat.',
      },
      {
        title: 'Dompet Koin Digital',
        desc: 'Koin hasil setor terkumpul jadi saldo, bisa ditukar hadiah atau saldo digital.',
      },
      {
        title: 'Misi & Kuis Harian',
        desc: 'Pengingat jadwal setor dan kuis harian untuk koin tambahan.',
      },
      {
        title: 'Informasi Lokasi Drop Point',
        desc: 'Alamat dan jam buka drop point Livora.',
      },
    ],
  },
];

const prinsipList = [
  {
    icon: <Eye size={22} />,
    title: 'Transparansi Tanpa Gimmick',
    desc: 'Kami menjelaskan data pasar apa adanya. Jika suatu jenis plastik multilayer (seperti sachet kecil) sulit didaur ulang dan bernilai sangat rendah, kami menyebutnya secara jujur agar warga tidak membangun ekspektasi daur ulang yang keliru.',
  },
  {
    icon: <Wrench size={22} />,
    title: 'Pendekatan Edukasi Praktis',
    desc: 'Instruksi Livora dirancang untuk dapur dan tempat sampah rumah tangga Indonesia yang nyata: singkat, jelas, tanpa istilah kimia yang rumit, dan dapat diterapkan tanpa perlu membeli wadah pilah mewah.',
  },
  {
    icon: <Handshake size={22} />,
    title: 'Kerja Sama dengan Bank Sampah & Pengolah Lokal',
    desc: 'Livora tidak menggantikan bank sampah unit maupun pekerja kebersihan yang telah beroperasi bertahun-tahun. Kami bekerja sama secara teknis dan memastikan material yang dikirim sudah bersih agar margin kerja para pengolah lokal meningkat secara adil.',
  },
];

const externalLinkStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '8px',
  padding: '14px 28px',
  fontSize: '1.05rem',
  fontWeight: '600',
  borderRadius: '14px',
  border: '1px solid rgba(255,255,255,0.7)',
  color: '#ffffff',
  backgroundColor: 'transparent',
  textDecoration: 'none',
  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
};

const cardLinkStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  padding: '6px 14px',
  fontSize: '0.85rem',
  fontWeight: '600',
  borderRadius: '12px',
  border: '1px solid #CFE3CF',
  backgroundColor: '#F3F5F2',
  color: '#256E2B',
  textDecoration: 'none',
  whiteSpace: 'nowrap',
};

export default function About({ onNavigate }) {
  const [stats, setStats] = useState(null);
  const [jenisList, setJenisList] = useState([]);

  useEffect(() => {
    setHalamanMeta(
      'Tentang Livora',
      'Mengenal Livora: visi, misi, dan cara kerja bank sampah digital dengan drop point terpusat.'
    );
  }, []);

  useEffect(() => {
    async function loadAboutData() {
      try {
        const [publicStats, wasteTypes] = await Promise.all([
          getPublicStatsApi(),
          getNilaiTukarApi(),
        ]);
        setStats(publicStats);
        setJenisList(wasteTypes);
      } catch (err) {
        console.error('Failed to load about stats:', err);
      }
    }
    loadAboutData();
  }, []);

  // Angka hero diambil dari data asli (GET /stats + master jenis sampah).
  const heroStats = [
    { value: stats ? formatNumber(stats.total_members) : '-', label: 'Member Terdaftar' },
    { value: stats ? `${formatNumber(stats.total_sampah_kg)} kg` : '-', label: 'Sampah Terkumpul' },
    { value: stats ? `${formatNumber(stats.total_minyak_liter)} L` : '-', label: 'Minyak Jelantah' },
    { value: stats ? formatNumber(stats.total_koin_beredar) : '-', label: 'Koin Beredar' },
    { value: jenisList.length > 0 ? String(jenisList.length) : '-', label: 'Jenis Sampah Diterima' },
  ];

  const jenisNames = jenisList
    .map((t) => t.jenis_sampah || t.nama_jenis)
    .filter(Boolean);

  return (
    <div style={{ backgroundColor: '#F3F5F2', minHeight: '85vh' }}>
      {/* Hero */}
      <section className="reveal stagger" style={{ backgroundColor: '#ffffff', paddingTop: '64px', paddingBottom: '56px' }}>
        <div className="container">
          <div className="grid grid-cols-2 md-grid-cols-1 gap-8" style={{ alignItems: 'center' }}>
            <div>
              <Badge
                variant="green"
                size="sm"
                style={{ marginBottom: '20px' }}
                icon={<Sprout size={13} />}
              >
                Tentang Livora
              </Badge>
              <h1
                style={{
                  fontSize: '2.75rem',
                  fontWeight: '800',
                  color: '#17291A',
                  letterSpacing: '-1.5px',
                  lineHeight: 1.12,
                }}
              >
                Pemilahan Sampah Mulai dari Rumah
              </h1>
              <p style={{ fontSize: '1.05rem', color: '#76877A', marginTop: '20px', lineHeight: 1.75 }}>
                Livora menghubungkan kebiasaan memilah di rumah dengan pencatatan
                bank sampah yang terbuka dan terukur.
              </p>
            </div>

            <div
              style={{
                backgroundColor: '#F3F5F2',
                border: '1px solid #CFE3CF',
                borderRadius: '18px',
                padding: '26px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  marginBottom: '14px',
                  flexWrap: 'wrap',
                }}
              >
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: '700',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: '#2E7D32',
                  }}
                >
                  Fokus Utama
                </span>
                <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#256E2B' }}>
                  Inisiatif Terbuka
                </span>
              </div>
              <p style={{ fontSize: '0.92rem', color: '#5C6B5F', lineHeight: 1.75 }}>
                Menghilangkan jurang pengetahuan teknis agar setiap gram plastik, kertas, dan
                logam yang dipilah dari rumah memiliki kepastian serap di fasilitas pengolahan
                nasional.
              </p>
              <div
                style={{
                  borderTop: '1px solid #CFE3CF',
                  marginTop: '18px',
                  paddingTop: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '0.85rem',
                  fontWeight: '600',
                  color: '#256E2B',
                }}
              >
                <Leaf size={16} />
                Berjalan untuk Indonesia Lestari
              </div>
            </div>
          </div>

          {/* Statistik Livora (data langsung dari API). Lima kartu: kg dan
              liter ditampilkan terpisah agar volume minyak tidak tenggelam. */}
          <div
            className="grid gap-4"
            style={{
              marginTop: '44px',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            }}
          >
            {heroStats.map((s) => (
              <div
                key={s.label}
                style={{
                  backgroundColor: '#F3F5F2',
                  borderRadius: '16px',
                  padding: '20px 16px',
                  textAlign: 'center',
                  border: '1px solid #EBF3EB',
                }}
              >
                <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#2E7D32' }}>
                  {s.value}
                </div>
                <div style={{ fontSize: '0.82rem', color: '#76877A', marginTop: '4px' }}>
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="container" style={{ marginTop: '48px' }}>
        {/* Visi & Misi */}
        <div className="grid grid-cols-2 md-grid-cols-1 gap-6">
          <Card style={{ boxShadow: '0 18px 40px -24px rgba(0,0,0,0.25)' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '14px',
                backgroundColor: '#F3F5F2',
                color: '#2E7D32',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px',
              }}
            >
              <Eye size={24} />
            </div>
            <h3 style={{ fontSize: '1.35rem', fontWeight: '800', color: '#17291A', marginBottom: '10px' }}>
              Visi Kami
            </h3>
            <p style={{ fontSize: '0.95rem', color: '#5C6B5F', lineHeight: 1.75 }}>
              Menjadi ekosistem bank sampah digital terdepan di Indonesia yang menjadikan pemilahan
              sampah sebagai kebiasaan harian, sekaligus menciptakan nilai ekonomi baru dari limbah
              rumah tangga.
            </p>
          </Card>

          <Card style={{ boxShadow: '0 18px 40px -24px rgba(0,0,0,0.25)' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '14px',
                backgroundColor: '#EAF3FA',
                color: '#0369A1',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px',
              }}
            >
              <Target size={24} />
            </div>
            <h3 style={{ fontSize: '1.35rem', fontWeight: '800', color: '#17291A', marginBottom: '10px' }}>
              Misi Kami
            </h3>
            <ul
              style={{
                fontSize: '0.95rem',
                color: '#5C6B5F',
                lineHeight: 1.75,
                paddingLeft: '18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <li>Menyediakan kanal setor sampah yang mudah, cepat, dan terverifikasi.</li>
              <li>Memberi apresiasi nyata berupa koin bagi kontribusi member. Penukaran dilakukan lewat Aplikasi Mobile Livora.</li>
              <li>Edukasi masyarakat tentang pemilahan sampah melalui artikel berkualitas.</li>
              <li>Melayani setor sampah offline di drop point terpusat: warga cukup datang ke lokasi Livora untuk ditimbang dan diverifikasi admin.</li>
            </ul>
          </Card>
        </div>

        {/* Cerita */}
        <Card style={{ marginTop: '28px' }}>
          <div className="grid grid-cols-2 md-grid-cols-1 gap-6" style={{ alignItems: 'center' }}>
            <div>
              <Badge variant="green" size="sm" style={{ marginBottom: '12px' }} icon={<Recycle size={13} />}>
                Cerita Livora
              </Badge>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#17291A', marginBottom: '12px' }}>
                Dari Tumpukan Sampah Menjadi Dampak Berharga
              </h3>
              <p style={{ fontSize: '0.95rem', color: '#5C6B5F', lineHeight: 1.75, marginBottom: '12px' }}>
                Livora lahir dari keresahan atas tingginya sampah rumah tangga yang tidak terpilah
                serta minimnya apresiasi bagi warga yang sudah berusaha memilah. Kami membangun
                sistem bank sampah digital: setiap setoran tercatat, setiap koin transparan, dan
                penukaran koin tinggal diajukan dari Aplikasi Mobile Livora lalu hadiahnya
                diambil di drop point Livora.
              </p>
              <p style={{ fontSize: '0.95rem', color: '#5C6B5F', lineHeight: 1.75 }}>
                Mulai dari minyak jelantah, botol plastik, kardus, kaleng, hingga kertas bekas,
                semuanya kami hargai. Karena tidak ada sampah yang benar-benar &quot;sampah&quot;, hanya
                sumber daya yang belum dikelola dengan tepat.
              </p>
            </div>

            <div
              style={{
                backgroundColor: '#F3F5F2',
                borderRadius: '18px',
                padding: '32px',
                border: '1px solid #CFE3CF',
                textAlign: 'center',
              }}
            >
              <Recycle size={54} color="#2E7D32" style={{ margin: '0 auto 14px' }} />
              <div style={{ fontSize: '2.4rem', fontWeight: '800', color: '#256E2B' }}>
                {jenisList.length > 0 ? `${jenisList.length} Jenis` : '-'}
              </div>
              <div style={{ fontSize: '0.95rem', color: '#1E4B21', marginTop: '6px', lineHeight: 1.6 }}>
                {jenisNames.length > 0
                  ? jenisNames.join(' • ')
                  : 'Minyak Jelantah • Botol Plastik • Kardus • Kaleng • Kertas'}
                <br />
                semuanya bernilai koin di Livora.
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Konteks & Urgensi */}
      <section className="reveal stagger" style={{ backgroundColor: '#F3F5F2', padding: '72px 0', marginTop: '56px' }}>
        <div className="container">
          <div className="grid grid-cols-2 md-grid-cols-1 gap-8" style={{ alignItems: 'start' }}>
            <div>
              <div style={overlineStyle}>Konteks &amp; Urgensi</div>
              <h2 style={sectionTitleStyle}>
                Realitas Krisis Sampah Bukan Sekadar Kurangnya Bak Sampah
              </h2>
              <p style={bodyTextStyle}>
                Tumpukan sampah di tempat pemrosesan akhir (TPA) nasional bukan sekadar persoalan
                volume, melainkan kegagalan sistematis dalam pemisahan kualitas material saat
                pertama kali dilepas oleh konsumen.
              </p>

              <div
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #E4EAE3',
                  borderRadius: '16px',
                  padding: '20px',
                  marginTop: '28px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.05)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '16px',
                    fontSize: '0.72rem',
                    fontWeight: '700',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: '#17291A',
                  }}
                >
                  <ChartColumn size={15} color="#2E7D32" />
                  Komposisi Sampah TPA
                </div>
                <div
                  style={{
                    display: 'flex',
                    height: '10px',
                    borderRadius: '9999px',
                    overflow: 'hidden',
                    backgroundColor: '#E4EAE3',
                  }}
                >
                  {komposisiTpa.map((s) => (
                    <div
                      key={s.label}
                      style={{ width: `${s.value}%`, backgroundColor: s.color }}
                    />
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-2" style={{ marginTop: '14px' }}>
                  {komposisiTpa.map((s) => (
                    <div key={s.label}>
                      <div style={{ fontSize: '0.95rem', fontWeight: '800', color: s.color }}>
                        {s.value}%
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#76877A', lineHeight: 1.4 }}>
                        {s.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {tantanganList.map((t) => (
                <Card key={t.no}>
                  <div style={{ display: 'flex', gap: '14px' }}>
                    <div
                      style={{
                        width: '42px',
                        height: '42px',
                        flexShrink: 0,
                        borderRadius: '12px',
                        backgroundColor: '#F3F5F2',
                        color: '#2E7D32',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {t.icon}
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: '0.68rem',
                          fontWeight: '700',
                          letterSpacing: '0.1em',
                          textTransform: 'uppercase',
                          color: '#76877A',
                          marginBottom: '8px',
                        }}
                      >
                        Tantangan {t.no}
                      </div>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: '800', color: '#17291A', marginBottom: '8px' }}>
                        {t.title}
                      </h3>
                      <p style={{ fontSize: '0.9rem', color: '#5C6B5F', lineHeight: 1.7 }}>{t.text}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Tiga Pilar Misi */}
      <section className="reveal stagger" style={{ backgroundColor: '#ffffff', padding: '72px 0' }}>
        <div className="container">
          <div style={{ marginBottom: '36px' }}>
            <div style={overlineStyle}>Tiga Pilar Misi</div>
            <h2 style={sectionTitleStyle}>Misi yang Kami Kerjakan di Lapangan</h2>
          </div>

          <div className="grid grid-cols-3 md-grid-cols-1 gap-6">
            {pilarList.map((p) => (
              <div
                key={p.no}
                style={{
                  backgroundColor: '#F3F5F2',
                  border: '1px solid #EBF3EB',
                  borderRadius: '16px',
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    backgroundColor: '#2E7D32',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.95rem',
                    fontWeight: '800',
                  }}
                >
                  {p.no}
                </div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#17291A' }}>{p.title}</h3>
                <p style={{ fontSize: '0.88rem', color: '#5C6B5F', lineHeight: 1.7, flex: 1 }}>{p.desc}</p>
                <div
                  style={{
                    alignSelf: 'flex-start',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 10px',
                    borderRadius: '8px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #CFE3CF',
                    fontSize: '0.68rem',
                    fontWeight: '700',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: '#256E2B',
                  }}
                >
                  {p.footerIcon}
                  {p.footer}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sinergi Dua Kanal */}
      <section className="reveal stagger" style={{ backgroundColor: '#F3F5F2', padding: '72px 0' }}>
        <div className="container">
          <div style={{ marginBottom: '36px' }}>
            <div style={overlineStyle}>Arsitektur Ekosistem</div>
            <h2 style={{ ...sectionTitleStyle, maxWidth: '760px' }}>
              Sinergi Dua Kanal: Portal Informasi Publik &amp; Aplikasi Operasional
            </h2>
            <p style={{ ...bodyTextStyle, maxWidth: '760px' }}>
              Livora membagi perannya secara tegas demi kejelasan interaksi publik: portal web
              berfungsi sebagai perpustakaan referensi, sementara aplikasi seluler menjalankan
              fungsi interaksi lapangan.
            </p>
          </div>

          <div className="grid grid-cols-2 md-grid-cols-1 gap-6">
            {kanalList.map((k) => (
              <Card key={k.type} style={{ display: 'flex', flexDirection: 'column' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    marginBottom: '16px',
                    flexWrap: 'wrap',
                  }}
                >
                  <Badge variant="green" size="sm" icon={k.badgeIcon}>
                    {k.badge}
                  </Badge>
                  <span style={{ fontSize: '0.75rem', color: '#76877A' }}>{k.meta}</span>
                </div>

                <h3 style={{ fontSize: '1.35rem', fontWeight: '800', color: '#17291A', marginBottom: '10px' }}>
                  {k.title}
                </h3>
                <p style={{ fontSize: '0.9rem', color: '#5C6B5F', lineHeight: 1.7, marginBottom: '18px' }}>
                  {k.desc}
                </p>

                <ul
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                    marginBottom: '20px',
                    flex: 1,
                  }}
                >
                  {k.features.map((f) => (
                    <li key={f.title} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                      <CircleCheck size={16} color="#2E7D32" style={{ marginTop: '3px', flexShrink: 0 }} />
                      <span style={{ fontSize: '0.87rem', color: '#5C6B5F', lineHeight: 1.65 }}>
                        <strong style={{ color: '#17291A', fontWeight: '700' }}>{f.title}</strong>
                        {': '}
                        {f.desc}
                      </span>
                    </li>
                  ))}
                </ul>

                <div
                  style={{
                    borderTop: '1px solid #E4EAE3',
                    paddingTop: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    flexWrap: 'wrap',
                  }}
                >
                  <span
                    style={{
                      fontSize: '0.68rem',
                      fontWeight: '700',
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      color: '#76877A',
                    }}
                  >
                    {k.role}
                  </span>
                  {k.type === 'web' ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onNavigate('katalog-sampah')}
                      rightIcon={<ArrowRight size={14} />}
                    >
                      Buka Katalog
                    </Button>
                  ) : (
                    <a href={APK_URL} target="_blank" rel="noopener noreferrer" style={cardLinkStyle}>
                      Unduh Aplikasi
                      <Download size={14} />
                    </a>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Prinsip Kami Bekerja */}
      <section className="reveal stagger" style={{ backgroundColor: '#ffffff', padding: '72px 0' }}>
        <div className="container">
          <div style={{ marginBottom: '36px' }}>
            <div style={overlineStyle}>Fondasi Etis</div>
            <h2 style={sectionTitleStyle}>Prinsip Kami Bekerja</h2>
            <p style={{ ...bodyTextStyle, maxWidth: '720px' }}>
              Tiga prinsip ini kami pegang di setiap panduan dan kerja sama.
            </p>
          </div>

          <div className="grid grid-cols-3 md-grid-cols-1 gap-6">
            {prinsipList.map((p) => (
              <div
                key={p.title}
                style={{
                  backgroundColor: '#F3F5F2',
                  border: '1px solid #EBF3EB',
                  borderRadius: '16px',
                  padding: '24px',
                }}
              >
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '12px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #CFE3CF',
                    color: '#2E7D32',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '16px',
                  }}
                >
                  {p.icon}
                </div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: '800', color: '#17291A', marginBottom: '10px' }}>
                  {p.title}
                </h3>
                <p style={{ fontSize: '0.88rem', color: '#5C6B5F', lineHeight: 1.7 }}>{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Kolaborasi di Lapangan */}
      <section className="reveal stagger" style={{ backgroundColor: '#F3F5F2', padding: '72px 0' }}>
        <div className="container">
          <div className="grid grid-cols-2 md-grid-cols-1 gap-8" style={{ alignItems: 'center' }}>
            <img
              src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1000&q=80"
              alt="Warga memilah sampah daur ulang bersama di lingkungan rumah"
              loading="lazy"
              style={{
                width: '100%',
                height: '320px',
                objectFit: 'cover',
                borderRadius: '18px',
                border: '1px solid #EBF3EB',
                display: 'block',
              }}
            />
            <div>
              <div style={overlineStyle}>Kolaborasi di Lapangan</div>
              <h2 style={sectionTitleStyle}>
                Bank Sampah Tumbuh dari Lingkungan RT/RW
              </h2>
              <p style={bodyTextStyle}>
                Pemilahan yang berhasil ditentukan orang-orangnya: kader lingkungan,
                petugas kebersihan, dan keluarga di RT/RW. Materi edukasi Livora bebas
                biaya. Pakai untuk memulai bank sampah di lingkungan Anda.
              </p>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '22px' }}>
                <span
                  style={{
                    padding: '7px 14px',
                    borderRadius: '9999px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #CFE3CF',
                    color: '#256E2B',
                    fontSize: '0.8rem',
                    fontWeight: '600',
                  }}
                >
                  Sampah Terpilah & Bersih
                </span>
                <span
                  style={{
                    padding: '7px 14px',
                    borderRadius: '9999px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #CFE3CF',
                    color: '#256E2B',
                    fontSize: '0.8rem',
                    fontWeight: '600',
                  }}
                >
                  Akses Edukasi Bebas Biaya
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Penutup */}
      <section
        style={{
          backgroundColor: '#2E7D32',
          color: '#ffffff',
          padding: '72px 0',
          textAlign: 'center',
        }}
      >
        <div className="container" style={{ maxWidth: '820px' }}>
          <Badge
            variant="green"
            size="sm"
            style={{
              marginBottom: '22px',
              backgroundColor: 'rgba(255,255,255,0.15)',
              color: '#ffffff',
              borderColor: 'rgba(255,255,255,0.35)',
            }}
            icon={<Sprout size={13} />}
          >
            Mulai Dari Rumah Hari Ini
          </Badge>
          <h2
            style={{
              fontSize: '2.25rem',
              fontWeight: '800',
              letterSpacing: '-1px',
              lineHeight: 1.25,
              color: '#ffffff',
            }}
          >
            Langkah Kecil Pemilahan Anda Menyelamatkan Rantai Daur Ulang Indonesia
          </h2>
          <p
            style={{
              color: 'rgba(255,255,255,0.88)',
              maxWidth: '620px',
              margin: '18px auto 30px',
              lineHeight: 1.75,
              fontSize: '1rem',
            }}
          >
            Pelajari klasifikasi material yang tepat melalui katalog kami atau gunakan aplikasi
            seluler Livora untuk mulai menyetorkan sampah terpilah Anda ke drop point terpusat
            Livora terdekat.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              variant="white"
              size="lg"
              onClick={() => onNavigate('katalog-sampah')}
              leftIcon={<Sprout size={18} />}
            >
              Jelajahi Katalog Sampah
            </Button>
            <a href={APK_URL} target="_blank" rel="noopener noreferrer" style={externalLinkStyle}>
              <Download size={18} />
              Download Aplikasi Mobile
            </a>
          </div>
          <p
            style={{
              margin: '18px 0 0',
              fontSize: '0.86rem',
              color: 'rgba(255,255,255,0.8)',
            }}
          >
            Baru pertama kali memakai Livora?
            <button
              type="button"
              onClick={() => onNavigate('panduan')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                marginLeft: '5px',
                padding: 0,
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#FFFFFF',
                fontFamily: 'inherit',
                fontSize: 'inherit',
                fontWeight: '700',
                textDecoration: 'underline',
                textUnderlineOffset: '3px',
              }}
            >
              Baca panduannya
              <ArrowRight size={13} />
            </button>
          </p>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '7px',
              marginTop: '22px',
              fontSize: '0.82rem',
              color: 'rgba(255,255,255,0.75)',
            }}
          >
            <Info size={14} />
            Akses web dapat digunakan bebas tanpa pendaftaran akun.
          </div>
        </div>
      </section>
    </div>
  );
}
