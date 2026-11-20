import { TrendingDown, TrendingUp } from 'lucide-react';

/**
 * KpiCard, kartu statistik pasca-dingkat ala CMS teratas:
 * label kecil tegas, angka besar tabular, ikon dalam bingkai warna,
 * selisih naik/turun vs periode sebelumnya (berdaun panah), dan
 * sparkline mini 14 hari di dasar kartu.
 */
export default function KpiCard({ label, value, unit, Icon, warna, warnaLatar, delta, spark }) {
  const pakaiSpark = Array.isArray(spark) && spark.length >= 2;
  const nilainya = pakaiSpark ? spark.map((v) => (typeof v === 'number' ? v : 0)) : [];

  // Poin sparkline dinormalisasi ke kotak 72 x 24 (jeda atas, bawah 3px).
  let titikSpark = [];
  if (pakaiSpark) {
    const keseluruhan = Math.max(...nilainya);
    const paling = Math.min(...nilainya);
    const menjangkau = Math.max(keseluruhan - paling, 0.0001);
    const lebar = 72;
    const tinggi = 24;
    const langkah = nilainya.length > 1 ? lebar / (nilainya.length - 1) : lebar;
    titikSpark = nilainya.map((v, i) => ({
      x: Number(i * langkah).toFixed(1),
      y: (tinggi - 4 - ((v - paling) / menjangkau) * (tinggi - 7)).toFixed(1),
    }));
  }

  // Chip tren: null = periode lalu kosong tapi sekarang ada (tampung "Baru").
  const statusDelta = delta === null || delta === undefined ? 'baru' : delta > 0 ? 'naik' : delta < 0 ? 'turun' : 'diam';
  const cipDelta =
    statusDelta === 'baru'
      ? { teks: 'Baru', warna: '#0369A1', latar: '#EAF3FA', Ikon: null }
      : statusDelta === 'naik'
        ? { teks: `+${delta}%`, warna: '#256E2B', latar: '#EBF3EB', Ikon: TrendingUp }
        : statusDelta === 'turun'
          ? { teks: `${delta}%`, warna: '#A93226', latar: '#FBEDEC', Ikon: TrendingDown }
          : { teks: 'Diam', warna: '#76877A', latar: '#EFF2EE', Ikon: null };

  return (
    <div
      className="admin-stat-card"
      style={{
        backgroundColor: '#ffffff',
        padding: '16px 18px 14px',
        borderRadius: '16px',
        border: '1px solid #E4EAE3',
        boxShadow: '0 1px 2px rgba(23, 41, 26, 0.05)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span
          style={{
            fontSize: '0.75rem',
            fontWeight: '800',
            color: warna,
            textTransform: 'uppercase',
            letterSpacing: '0.4px',
          }}
        >
          {label}
        </span>
        <span
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '10px',
            backgroundColor: warnaLatar,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {Icon && <Icon size={16} color={warna} />}
        </span>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: '10px',
          marginTop: '6px',
        }}
      >
        <div>
          <div
            style={{
              fontSize: '1.75rem',
              fontWeight: '800',
              color: '#17291A',
              letterSpacing: '-0.5px',
              lineHeight: 1.1,
            }}
          >
            {value}{' '}
            {unit && (
              <span style={{ fontSize: '0.82rem', color: '#76877A', fontWeight: '600' }}>{unit}</span>
            )}
          </div>

          {/* Chip selisih vs periode sebelumnya */}
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              marginTop: '8px',
              padding: '3px 8px',
              borderRadius: '999px',
              backgroundColor: cipDelta.latar,
              color: cipDelta.warna,
              fontSize: '0.7rem',
              fontWeight: '800',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {cipDelta.Ikon && <cipDelta.Ikon size={12} />}
            {cipDelta.teks}
            {statusDelta === 'naik' || statusDelta === 'turun' ? ' vs 7 hari' : ''}
          </span>
        </div>

        {pakaiSpark && (
          <svg width="72" height="24" viewBox="0 0 72 24" aria-hidden="true" style={{ flexShrink: 0 }}>
            <polyline
              points={titikSpark.map((p) => `${p.x},${p.y}`).join(' ')}
              fill="none"
              stroke={warna}
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.85"
            />
            <circle
              cx={titikSpark[titikSpark.length - 1].x}
              cy={titikSpark[titikSpark.length - 1].y}
              r="2.3"
              fill={warna}
            />
          </svg>
        )}
      </div>
    </div>
  );
}
