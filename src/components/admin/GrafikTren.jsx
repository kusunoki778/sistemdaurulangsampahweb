import { useMemo, useRef, useState } from 'react';

/**
 * GrafikTren, grafik garis/area SVG buatan sendiri (tanpa pustaka baru)
 * untuk deret harian dari /admin/stats.tren.harian.
 *
 * Fitur ala CMS teratas:
 *  - Tab metrik: Sampah (kg) / Minyak (L) / Koin / Member baru.
 *  - Chip periode: 7 atau 14 hari terakhir.
 *  - Hover: garis bantu vertikal + titik + tooltip mengikuti nilai.
 */
const METRIK = [
  { key: 'sampah_kg', label: 'Sampah (kg)', warna: '#2E7D32', latar: '#EBF3EB', satuan: 'kg' },
  { key: 'minyak_liter', label: 'Minyak (L)', warna: '#3C4A3E', latar: '#EFF2EE', satuan: 'L' },
  { key: 'koin', label: 'Koin', warna: '#B26A00', latar: '#FFF2D2', satuan: 'koin' },
  { key: 'member', label: 'Member Baru', warna: '#0369A1', latar: '#EAF3FA', satuan: 'member' },
];

const NAMA_BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

/** "2026-11-09" -> "9 Nov" (label sumbu). */
const tanggalPendek = (t) => {
  const bagian = String(t).split('-').map(Number);
  return `${bagian[2]} ${NAMA_BULAN[(bagian[1] || 1) - 1] ?? ''}`;
};

/** Format nilai: koin & member bulat + pemisah ribuan; satuan lain ke-desimal. */
const formatNilai = (v, key) => {
  if (key === 'koin' || key === 'member') {
    return Math.round(v).toLocaleString('id-ID');
  }
  return Number(v.toFixed(2)).toLocaleString('id-ID');
};

export default function GrafikTren({ harian }) {
  const [metrikKey, setMetrikKey] = useState('sampah_kg');
  const [periode, setPeriode] = useState(14);
  const [hoverIdx, setHoverIdx] = useState(null);
  const kotakSvg = useRef(null);

  // Data aman: harian bisa null saat pemuatan / backend belum diperbarui.
  const data = useMemo(() => (Array.isArray(harian) ? harian : []), [harian]);

  const metrik = METRIK.find((m) => m.key === metrikKey);
  const potong = useMemo(() => (data.length > periode ? data.slice(-periode) : data), [data, periode]);
  const nilai = potong.map((h) => h[metrikKey] ?? 0);
  const terbesar = Math.max(...nilai, 1);

  // ---- Geometri SVG (viewBox 0 0 740 230) ----
  const lekuk = { kiri: 44, kanan: 14, atas: 14, bawah: 30 };
  const lebarG = 740;
  const tinggiG = 230;
  const dalamLebar = lebarG - lekuk.kiri - lekuk.kanan;
  const dalamTinggi = tinggiG - lekuk.atas - lekuk.bawah;
  const dasar = lekuk.atas + dalamTinggi;
  const xAt = (i) => lekuk.kiri + (nilai.length > 1 ? (i * dalamLebar) / (nilai.length - 1) : dalamLebar / 2);
  const yAt = (v) => lekuk.atas + (1 - v / terbesar) * dalamTinggi;

  const alurGaris = nilai.map((v, i) => `${xAt(i).toFixed(1)},${yAt(v).toFixed(1)}`).join(' ');
  const alurArea = nilai.length
    ? `${xAt(0).toFixed(1)},${dasar} ${alurGaris} ${xAt(nilai.length - 1).toFixed(1)},${dasar}`
    : '';

  // Garis bantuan horizontal: 5 tingkat (0 sampai puncak).
  const bantuan = [0, 0.25, 0.5, 0.75, 1].map((rasio) => terbesar * rasio);

  const hoverNilai =
    hoverIdx !== null && nilai[hoverIdx] !== undefined
      ? { x: xAt(hoverIdx), y: yAt(nilai[hoverIdx]), v: nilai[hoverIdx], tanggal: potong[hoverIdx]?.tanggal }
      : null;

  const padaGeser = (e) => {
    if (!kotakSvg.current || nilai.length === 0) return;
    const kotak = kotakSvg.current.getBoundingClientRect();
    const relasi = ((e.clientX - kotak.left) / kotak.width) * lebarG;
    const dijepit = Math.max(lekuk.kiri, Math.min(relasi, lebarG - lekuk.kanan));
    const hitung = dalamLebar / Math.max(nilai.length - 1, 1);
    const indeks = Math.round((dijepit - lekuk.kiri) / hitung);
    setHoverIdx(Math.max(0, Math.min(nilai.length - 1, indeks)));
  };

  if (data.length === 0) {
    return (
      <div
        style={{
          backgroundColor: '#ffffff',
          border: '1px solid #E4EAE3',
          borderRadius: '16px',
          padding: '20px',
        }}
      >
        <h3 style={{ fontSize: '1.05rem', fontWeight: '800', color: '#17291A', margin: '0 0 4px' }}>
          Aliran 14 Hari
        </h3>
        <p style={{ fontSize: '0.83rem', color: '#9AAB9D', margin: 0 }}>
          Data tren belum tersedia. Terisi otomatis setelah backend menyajikannya.
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        border: '1px solid #E4EAE3',
        borderRadius: '16px',
        boxShadow: '0 1px 2px rgba(23, 41, 26, 0.05)',
        padding: '18px 20px 12px',
      }}
    >
      {/* Kepala: judul + tab metrik + chip periode */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '6px',
        }}
      >
        <h3 style={{ fontSize: '1.05rem', fontWeight: '800', color: '#17291A', margin: 0 }}>
          Aliran {periode} Hari
        </h3>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          {METRIK.map((m) => {
            const aktif = metrikKey === m.key;
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => {
                  setMetrikKey(m.key);
                  setHoverIdx(null);
                }}
                style={{
                  padding: '6px 12px',
                  borderRadius: '999px',
                  border: `1px solid ${aktif ? m.warna : '#E4EAE3'}`,
                  backgroundColor: aktif ? m.latar : '#ffffff',
                  color: aktif ? m.warna : '#76877A',
                  fontWeight: aktif ? 800 : 600,
                  fontSize: '0.78rem',
                  cursor: 'pointer',
                }}
              >
                {m.label}
              </button>
            );
          })}

          <span style={{ width: '1px', height: '22px', backgroundColor: '#E4EAE3', margin: '0 4px' }} />

          {[7, 14].map((p) => {
            const aktif = periode === p;
            return (
              <button
                key={p}
                type="button"
                onClick={() => {
                  setPeriode(p);
                  setHoverIdx(null);
                }}
                style={{
                  padding: '6px 11px',
                  borderRadius: '999px',
                  border: `1px solid ${aktif ? '#17291A' : '#E4EAE3'}`,
                  backgroundColor: aktif ? '#17291A' : '#ffffff',
                  color: aktif ? '#ffffff' : '#76877A',
                  fontWeight: 800,
                  fontSize: '0.78rem',
                  cursor: 'pointer',
                }}
              >
                {p} hari
              </button>
            );
          })}
        </div>
      </div>

      <p style={{ fontSize: '0.78rem', color: '#76877A', margin: '0 0 8px' }}>
        Total {formatNilai(nilai.reduce((a, v) => a + v, 0), metrikKey)} {metrik.satuan} selama {potong.length} hari.
      </p>

      {/* Bungkus SVG: tooltip absolut di atas kanvas */}
      <div style={{ position: 'relative' }}>
        <svg
          ref={kotakSvg}
          viewBox={`0 0 ${lebarG} ${tinggiG}`}
          style={{ width: '100%', height: 'auto', display: 'block' }}
          onMouseMove={padaGeser}
          onMouseLeave={() => setHoverIdx(null)}
        >
          {/* Garis bantuan + label sumbu Y */}
          {bantuan.map((v, i) => (
            <g key={i}>
              <line
                x1={lekuk.kiri}
                x2={lebarG - lekuk.kanan}
                y1={yAt(v)}
                y2={yAt(v)}
                stroke={v === 0 ? '#E4EAE3' : '#EFF2EE'}
                strokeWidth="1"
                strokeDasharray={v === 0 ? undefined : '3 4'}
              />
              <text x={lekuk.kiri - 8} y={yAt(v) + 3.5} textAnchor="end" fontSize="10" fill="#9AAB9D">
                {formatNilai(v, metrikKey)}
              </text>
            </g>
          ))}

          {/* Area + garis tren */}
          <polygon points={alurArea} fill={metrik.warna} opacity="0.08" />
          <polyline
            points={alurGaris}
            fill="none"
            stroke={metrik.warna}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Titik data: semua bila 7 hari; tiap-3 bila 14 */}
          {nilai.map((v, i) => {
            const tampilTitik = potong.length <= 7 || i % 3 === 0 || i === nilai.length - 1;
            if (!tampilTitik) return null;
            return (
              <circle
                key={i}
                cx={xAt(i)}
                cy={yAt(v)}
                r={hoverIdx === i ? 4.5 : 2.8}
                fill={hoverIdx === i ? metrik.warna : '#ffffff'}
                stroke={metrik.warna}
                strokeWidth="1.6"
              />
            );
          })}

          {/* Garis bantu hover */}
          {hoverNilai && (
            <g>
              <line
                x1={hoverNilai.x}
                x2={hoverNilai.x}
                y1={lekuk.atas}
                y2={dasar}
                stroke="#C2CEC5"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <circle cx={hoverNilai.x} cy={hoverNilai.y} r="4.5" fill={metrik.warna} />
            </g>
          )}

          {/* Label tanggal: semua bila 7 hari, tiap-2 bila 14 */}
          {potong.map((h, i) => {
            if (potong.length > 7 && i % 2 === 1 && i !== nilai.length - 1) return null;
            return (
              <text key={h.tanggal ?? i} x={xAt(i)} y={dasar + 16} textAnchor="middle" fontSize="10" fill="#9AAB9D">
                {tanggalPendek(h.tanggal ?? '')}
              </text>
            );
          })}
        </svg>

        {/* Tooltip hover */}
        {hoverNilai && (
          <div
            style={{
              position: 'absolute',
              left: `${(hoverNilai.x / lebarG) * 100}%`,
              top: `${(hoverNilai.y / tinggiG) * 100}%`,
              transform: 'translate(-50%, -130%)',
              backgroundColor: '#17291A',
              color: '#ffffff',
              padding: '7px 10px',
              borderRadius: '9px',
              fontSize: '0.75rem',
              fontWeight: 700,
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              boxShadow: '0 8px 18px -8px rgba(23, 41, 26, 0.5)',
              zIndex: 2,
            }}
          >
            {tanggalPendek(hoverNilai.tanggal ?? '')} - {formatNilai(hoverNilai.v, metrikKey)} {metrik.satuan}
            <span
              style={{
                position: 'absolute',
                left: '50%',
                bottom: '-4px',
                width: '8px',
                height: '8px',
                backgroundColor: '#17291A',
                transform: 'translateX(-50%) rotate(45deg)',
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
