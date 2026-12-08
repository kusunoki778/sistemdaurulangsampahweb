/**
 * Komponen tampilan struk untuk pratinjau di CMS.
 *
 * Dipakai bersama oleh Verifikasi Setor Sampah dan Verifikasi Tukar Reward
 * supaya tampilan struk kedua halaman selalu sama: gaya struk kasir 80 mm,
 * huruf monospace, garis putus-putus, rincian kanan-kiri, total, dan catatan.
 */

const GARIS = { borderTop: '1px dashed #9AAB9D', margin: '10px 0' };

/**
 * @param {{judul: string, nomor: string, baris: Array<[string, string]>, total?: [string, string], catatan?: string}} data
 */
export default function PratinjauStruk({ data }) {
  if (!data) return null;

  const baris = (data.baris || []).filter(Boolean);

  return (
    <div
      style={{
        fontFamily: "'Courier New', monospace",
        fontSize: '0.85rem',
        color: '#17291A',
        border: '1px solid #E4EAE3',
        borderRadius: '12px',
        padding: '18px',
        backgroundColor: '#FBFCFA',
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: '12px' }}>
        <div style={{ fontSize: '1.05rem', fontWeight: '700', letterSpacing: '1px' }}>LIVORA</div>
        <div style={{ fontSize: '0.8rem', color: '#76877A' }}>{data.judul}</div>
      </div>

      <div style={GARIS} />

      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', marginBottom: '6px' }}>
        <span style={{ color: '#76877A' }}>Nomor</span>
        <span style={{ textAlign: 'right' }}>{data.nomor}</span>
      </div>

      {baris.map(([label, nilai], i) => (
        <div
          key={`${label}-${i}`}
          style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', marginBottom: '6px' }}
        >
          <span style={{ color: '#76877A' }}>{label}</span>
          <span style={{ textAlign: 'right' }}>{nilai}</span>
        </div>
      ))}

      {data.total && (
        <>
          <div style={GARIS} />
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', fontWeight: '700' }}>
            <span>{data.total[0]}</span>
            <span>{data.total[1]}</span>
          </div>
        </>
      )}

      {data.catatan && (
        <p style={{ marginTop: '10px', fontSize: '0.78rem', color: '#76877A', lineHeight: 1.5 }}>
          {data.catatan}
        </p>
      )}

      <div style={GARIS} />
      <p style={{ textAlign: 'center', fontSize: '0.78rem', color: '#76877A' }}>
        Terima kasih telah menggunakan Livora
      </p>
    </div>
  );
}
