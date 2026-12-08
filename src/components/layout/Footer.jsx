import { Recycle, Phone, Mail, MapPin, Clock } from 'lucide-react';

/**
 * Footer public, tata letak mengikuti desain Figma (4 kolom):
 * identitas · Navigasi Cepat · Kategori Sampah Populer · Kontak & Informasi.
 * Tanpa emoji; link "Unduh Aplikasi" mengarah ke berkas APK (GitHub Releases).
 */
export default function Footer({ onNavigate }) {
  const handleNav = (pageId) => {
    onNavigate(pageId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLink = (pageId) => {
    if (pageId === '__apk') {
      window.open(
        'https://github.com/kusunoki778/sistemdaurulangsampahmobile/releases/latest/download/Livora-arm64.apk',
        '_blank',
        'noopener,noreferrer'
      );
      return;
    }
    handleNav(pageId);
  };

  const navLinks = [
    { id: 'home', label: 'Beranda' },
    { id: 'artikel', label: 'Artikel Edukasi' },
    { id: 'katalog-sampah', label: 'Katalog Sampah' },
    { id: 'panduan', label: 'Panduan Aplikasi' },
    { id: 'kontak', label: 'Hubungi Kami' },
    { id: 'tentang', label: 'Tentang Kami' },
    { id: '__apk', label: 'Unduh Aplikasi' },
  ];

  const dropPointInfo = [
    'Setor langsung di drop point',
    'Buka Senin-Sabtu, 08.00-17.00 WIB',
    'Menerima plastik, kertas, logam, dan kaca',
    'Koin masuk setelah verifikasi admin',
  ];

  const contactItems = [
    { Icon: Mail, text: 'livora.system@gmail.com' },
    { Icon: Phone, text: '+62 812-3456-7890 (Call & WA)' },
    {
      Icon: MapPin,
      text: 'Gedung Livora Green Center, Jl. Kebon Jeruk No. 88, Jakarta Barat',
    },
  ];

  const headingStyle = {
    color: '#ffffff',
    fontSize: '0.78rem',
    fontWeight: '700',
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    marginBottom: '16px',
  };

  const linkBtnStyle = {
    background: 'none',
    border: 'none',
    color: '#C2CEC5',
    fontSize: '0.9rem',
    padding: 0,
    textAlign: 'left',
    cursor: 'pointer',
    transition: 'color 0.15s ease',
  };

  return (
    <footer
      style={{
        backgroundColor: '#1c3527',
        color: '#A9CBA9',
        paddingTop: '64px',
        paddingBottom: '32px',
        borderTop: '1px solid rgba(255, 255, 255, 0.06)',
      }}
    >
      <div className="container">
        <div
          className="grid md-grid-cols-1 gap-8"
          style={{ gridTemplateColumns: '1.5fr 1fr 1fr 1.1fr', marginBottom: '48px' }}
        >
          {/* Kolom 1: identitas */}
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '18px',
              }}
            >
              <span
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  backgroundColor: '#2E7D32',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                }}
              >
                <Recycle size={20} />
              </span>
              <span style={{ fontSize: '1.3rem', fontWeight: '800', color: '#ffffff' }}>
                Livora<span style={{ color: '#4C9A50' }}>.</span>
              </span>
            </div>

            <p
              style={{
                fontSize: '0.9rem',
                lineHeight: 1.65,
                color: '#A9CBA9',
                marginBottom: '18px',
              }}
            >
              Bank sampah di Jakarta Barat. Bawa sampah terpilah ke drop point,
              ditimbang, koin masuk setelah verifikasi admin.
            </p>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '0.8rem',
                fontWeight: '700',
                color: '#A9CBA9',
                border: '1px solid rgba(134, 239, 172, 0.4)',
                borderRadius: '9999px',
                padding: '7px 14px',
              }}
            >
              <Clock size={14} />
              Buka Senin-Sabtu, 08.00-17.00 WIB
            </div>
          </div>

          {/* Kolom 2: Navigasi Cepat */}
          <div>
            <h4 style={headingStyle}>Navigasi Cepat</h4>
            <ul
              style={{
                listStyle: 'none',
                padding: 0,
                margin: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              {navLinks.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => handleLink(link.id)}
                    style={linkBtnStyle}
                    onMouseOver={(e) => {
                      e.currentTarget.style.color = '#4C9A50';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.color = '#C2CEC5';
                    }}
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Kolom 3: Jam & Lokasi Drop Point */}
          <div>
            <h4 style={headingStyle}>Jam & Lokasi Drop Point</h4>
            <ul
              style={{
                listStyle: 'none',
                padding: 0,
                margin: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              {dropPointInfo.map((item) => (
                <li key={item} style={{ fontSize: '0.9rem', color: '#C2CEC5', lineHeight: 1.55 }}>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Kolom 4: Kontak & Informasi */}
          <div>
            <h4 style={headingStyle}>Kontak & Informasi</h4>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                fontSize: '0.875rem',
              }}
            >
              {contactItems.map((item) => {
                const { Icon } = item;
                return (
                  <div
                    key={item.text}
                    style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}
                  >
                    <Icon
                      size={16}
                      color="#4C9A50"
                      style={{ flexShrink: 0, marginTop: '3px' }}
                    />
                    <span style={{ color: '#C2CEC5', lineHeight: 1.55 }}>{item.text}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          style={{
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            paddingTop: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            fontSize: '0.85rem',
          }}
        >
          <div style={{ color: '#C2CEC5' }}>
            Copyright {new Date().getFullYear()} Livora Indonesia. Seluruh hak cipta
            dilindungi.
          </div>
          <div style={{ color: '#A9CBA9', textAlign: 'right', maxWidth: '520px', lineHeight: 1.6 }}>
            Setor sampah langsung di drop point. Katalog hadiah & penukaran koin ada
            di Aplikasi Mobile Livora.
          </div>
        </div>
      </div>
    </footer>
  );
}
