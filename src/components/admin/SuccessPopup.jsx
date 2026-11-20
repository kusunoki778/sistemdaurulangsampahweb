import { useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';

/**
 * SuccessPopup, kartu pujian pasca aksi ala CMS teratas:
 * lingkaran hijau pop-in + centang tergambar + tembakan konfeti palet
 * Livora, dan garis waktu kecil yang menyusut (penanda tutup otomatis).
 *
 * Ditetapkan sekali di App.jsx (`showSuccess`), dipakai semua halaman
 * admin dengan pola sama supaya ritme suksesnya seragam.
 *
 * Props:
 *  - title    : judul tegas, mis. "Verifikasi Selesai" (wajib)
 *  - subtitle : penjelas singkat gaya bahasa manusia (opsional)
 *  - onClose  : dipanggil saat otomatis (default 2400ms), Escape, atau klik
 *  - stretch  : durasi tampil (ms)
 *
 * Aksesibilitas: hormat `prefers-reduced-motion`, konfeti & pop dinonaktif,
 * kartu tampil langsung tanpa gerakan.
 */

const WARNA_KONFETI = ['#2E7D32', '#4C9A50', '#F9A825', '#EBF3EB', '#CFE3CF', '#B26A00'];

/** LCG deterministik: perutan murni dari bibit (id popup dari Date.now()). */
const buatAcak = (bibit) => {
  let nilai = bibit % 4294967296;
  return () => {
    nilai = (nilai * 1664525 + 1013904223) % 4294967296;
    return nilai / 4294967296;
  };
};

export default function SuccessPopup({ title, subtitle, onClose, stretch = 2400, seed = 1 }) {
  const gerakDitahan = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  const konfeti = useMemo(() => {
    if (gerakDitahan) return [];
    const acak = buatAcak(seed + 1);
    return Array.from({ length: 16 }).map((_, i) => {
      const sudut = (i / 16) * Math.PI * 2 + acak() * 0.4;
      const jarak = 70 + acak() * 70;
      return {
        id: i,
        tx: Math.round(Math.cos(sudut) * jarak),
        ty: Math.round(Math.sin(sudut) * jarak + 46),
        rz: Math.round((acak() * 2 - 1) * 340),
        delay: Number(acak() * 0.18).toFixed(2),
        warna: WARNA_KONFETI[i % WARNA_KONFETI.length],
        lebar: 5 + Math.round(acak() * 4),
        tinggi: 9 + Math.round(acak() * 5),
      };
    });
  }, [gerakDitahan, seed]);

  useEffect(() => {
    if (!title) return undefined;
    const timer = setTimeout(onClose, stretch);
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [title, onClose, stretch]);

  if (!title) return null;

  return createPortal(
    <div
      className={gerakDitahan ? 'popup-tanpa-gerak' : undefined}
      role="status"
      aria-live="polite"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100000,
        backgroundColor: 'rgba(23, 41, 26, 0.45)',
        backdropFilter: 'blur(2px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        animation:gerakDitahan ? undefined : 'popupBackdrop 0.2s ease-out',
        cursor: 'pointer',
      }}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '20px',
          padding: '30px 38px 0',
          maxWidth: '360px',
          width: '100%',
          textAlign: 'center',
          boxShadow: '0 24px 48px -12px rgba(23, 41, 26, 0.35)',
          overflow: 'hidden',
          animation: gerakDitahan ? undefined : 'popupPop 0.45s cubic-bezier(0.2, 0.9, 0.3, 1.4)',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Lingkaran sukses + centang tergambar */}
        <div
          style={{
            position: 'relative',
            width: '84px',
            height: '84px',
            margin: '0 auto',
          }}
        >
          {!gerakDitahan &&
            konfeti.map((p) => (
              <span
                key={p.id}
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: `${p.lebar}px`,
                  height: `${p.tinggi}px`,
                  backgroundColor: p.warna,
                  borderRadius: '2px',
                  opacity: 0,
                  '--tx': `${p.tx}px`,
                  '--ty': `${p.ty}px`,
                  '--rz': `${p.rz}deg`,
                  animation: `konfetiBurst 1.1s ease-out ${p.delay}s forwards`,
                  pointerEvents: 'none',
                }}
              />
            ))}

          <span
            style={{
              position: 'absolute',
              inset: '8px',
              borderRadius: '999px',
              backgroundColor: '#2E7D32',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              animation: gerakDitahan
                ? undefined
                : 'lingkaranPop 0.4s cubic-bezier(0.2, 0.9, 0.3, 1.4) both',
            }}
          >
            <svg width="34" height="34" viewBox="0 0 52 52" fill="none" aria-hidden="true">
              <path
                d="M14 27l8 8 16-17"
                stroke="#ffffff"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  strokeDasharray: 48,
                  // Tanpa gerakan: langsung tergambar penuh (jangan transparan).
                  strokeDashoffset: gerakDitahan ? 0 : 48,
                  animation: gerakDitahan ? undefined : 'checkDraw 0.35s ease-out 0.18s forwards',
                }}
              />
            </svg>
          </span>
        </div>

        {/* Judul + penjelas */}
        <h2
          style={{
            fontSize: '1.2rem',
            fontWeight: '800',
            color: '#17291A',
            margin: '18px 0 0',
            letterSpacing: '-0.2px',
          }}
        >
          {title}
        </h2>
        {subtitle && (
          <p
            style={{
              fontSize: '0.9rem',
              color: '#76877A',
              margin: '7px 0 0',
              lineHeight: 1.5,
            }}
          >
            {subtitle}
          </p>
        )}

        {/* Pernafaskan ruang di bawah teks */}
        <div style={{ height: '22px' }} />

        {/* Garis waktu penyusut: penanda visual tutup otomatis */}
        <span
          style={{
            position: 'absolute',
            left: 0,
            bottom: 0,
            display: 'block',
            height: '3px',
            backgroundColor: '#2E7D32',
            width: '100%',
            animation: gerakDitahan ? undefined : `popupTimer ${stretch}ms linear forwards`,
          }}
        />
      </div>
    </div>,
    document.body
  );
}
