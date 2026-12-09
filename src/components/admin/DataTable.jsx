/**
 * DataTable, cangkang tabel data baku untuk seluruh CMS Livora.
 *
 * Fitur yang memaksa konsistensi antar halaman:
 *  - Kepala tabel sticky saat di gulir (prop maxHeight opsional).
 *  - State pemuatan: baris skeleton berdenyut (bukan teks "memuat...").
 *  - State kosong: EmptyState seragam + aksi opsional.
 *  - Baris hover halus, kolom aksi rata kanan, angka tabular.
 *
 * Pemakaian:
 *  <DataTable
 *    columns={[{ key:'nama', label:'Nama', render:(row)=>..., align:'right' }]}
 *    rows={daftar}
 *    loading={loading}
 *    emptyIcon={<Gift size={40} />} emptyTitle="..." emptyMessage="..."
 *    onEmptyAction={...} emptyActionLabel="Tambah"
 *    maxHeight="520px"
 *    foot={<AlasTabel ... />}
 *  />
 */
import EmptyState from '../common/EmptyState';

const selKolom = (col) => ({
  width: col.width,
  minWidth: col.minWidth,
  textAlign: col.align || 'left',
  padding: col.header ? '12px 16px' : '13px 16px',
});

function BarisSkeleton({ columns, index }) {
  // Lebar & jeda deterministik per baris (murni, hormat aturan purity):
  // variasi cukup agar skeleton terasa "hidup" tanpa Math.random.
  const variasi = (index * 37 + 13) % 36;
  return (
    <tr>
      {columns.map((col, i) => (
        <td key={col.key} style={selKolom(col)}>
          <div
            style={{
              height: '13px',
              borderRadius: '6px',
              backgroundColor: '#EFF2EE',
              animation: 'denyutSkeleton 1.4s ease-in-out infinite',
              animationDelay: `${(i * 0.12 + index * 0.05) % 0.7}s`,
              width: `${50 + variasi - (i % 3) * 6}%`,
            }}
          />
        </td>
      ))}
    </tr>
  );
}

export default function DataTable({
  columns,
  rows,
  keyField = 'id',
  loading = false,
  emptyIcon,
  emptyTitle = 'Belum ada data',
  emptyMessage,
  onEmptyAction,
  emptyActionLabel,
  maxHeight,
  foot,
}) {
  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        border: '1px solid #E4EAE3',
        borderRadius: '16px',
        boxShadow: '0 1px 2px rgba(23, 41, 26, 0.05)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          overflowX: 'auto',
          maxHeight,
          overflowY: maxHeight ? 'auto' : undefined,
        }}
      >
        <table
          style={{
            width: '100%',
            // 'separate' + borderSpacing 0: syarat agar border thead ikut
            // sticky saat di gulir (border 'collapse' tertinggal di atas).
            borderCollapse: 'separate',
            borderSpacing: 0,
            textAlign: 'left',
            fontSize: '0.875rem',
          }}
        >
          <thead>
            <tr
              style={{
                backgroundColor: '#F7FAF7',
              }}
            >
              {columns.map((col) => (
                <th
                  key={col.key}
                  style={{
                    ...selKolom(col),
                    position: maxHeight ? 'sticky' : undefined,
                    top: maxHeight ? 0 : undefined,
                    zIndex: 1,
                    backgroundColor: '#F7FAF7',
                    color: '#6B7D6E',
                    fontSize: '0.71rem',
                    fontWeight: '800',
                    textTransform: 'uppercase',
                    letterSpacing: '0.7px',
                    whiteSpace: 'nowrap',
                    verticalAlign: 'middle',
                    borderBottom: '1px solid #E4EAE3',
                  }}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <BarisSkeleton key={`skeleton-${i}`} columns={columns} index={i} />
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} style={{ padding: '20px' }}>
                  <EmptyState icon={emptyIcon} title={emptyTitle} message={emptyMessage}>
                    {onEmptyAction && (
                      <button
                        type="button"
                        onClick={onEmptyAction}
                        style={{
                          padding: '8px 18px',
                          borderRadius: '10px',
                          backgroundColor: '#2E7D32',
                          color: '#ffffff',
                          fontWeight: '700',
                          fontSize: '0.85rem',
                        }}
                      >
                        {emptyActionLabel || 'Tambah'}
                      </button>
                    )}
                  </EmptyState>
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => (
                <tr
                  key={typeof row === 'object' && row !== null ? row[keyField] ?? idx : idx}
                  style={{
                    transition: 'background-color 0.12s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#F7FAF7';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      style={{
                        ...selKolom(col),
                        color: '#2B3A2E',
                        verticalAlign: 'middle',
                        borderBottom:
                          idx === rows.length - 1 ? 'none' : '1px solid #EDF2EE',
                        fontVariantNumeric: col.numeric ? 'tabular-nums' : undefined,
                        whiteSpace: col.nowrap ? 'nowrap' : undefined,
                      }}
                    >
                      {col.render ? col.render(row) : row[col.key] ?? '-'}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {foot && foot}
    </div>
  );
}
