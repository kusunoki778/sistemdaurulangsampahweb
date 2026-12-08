/**
 * Cetak struk kasir 80 mm lewat dialog print browser.
 * Pengguna bisa memilih printer atau "Simpan sebagai PDF".
 */

function escapeHtml(nilai) {
  return String(nilai ?? '-')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * @param {{judul: string, nomor: string, baris: Array<[string, string]>, total?: [string, string], catatan?: string}} data
 */
export function cetakStruk(data) {
  const halaman = window.open('', '_blank', 'noopener,noreferrer,width=420,height=720');
  if (!halaman) return false;

  const baris = data.baris
    .filter(Boolean)
    .map(
      ([label, nilai]) =>
        `<div class="baris"><span class="label">${escapeHtml(label)}</span><span>${escapeHtml(nilai)}</span></div>`
    )
    .join('');

  const total = data.total
    ? `<div class="garis"></div><div class="baris total"><span>${escapeHtml(data.total[0])}</span><span>${escapeHtml(data.total[1])}</span></div>`
    : '';

  const catatan = data.catatan
    ? `<div class="catatan">${escapeHtml(data.catatan)}</div>`
    : '';

  halaman.document.write(`<!doctype html><html lang="id"><head><meta charset="utf-8"><title>${escapeHtml(data.judul)}</title><style>
    @page{size:80mm auto;margin:4mm}
    body{width:72mm;margin:0;font:12px/1.5 monospace;color:#111}
    h1{text-align:center;font-size:15px;letter-spacing:1px;margin:0 0 2px}
    h2{text-align:center;font-size:11px;font-weight:400;margin:0 0 10px}
    .garis{border-top:1px dashed #111;margin:8px 0}
    .baris{display:flex;justify-content:space-between;gap:10px;margin:4px 0}
    .label{color:#555}
    .total{font-weight:700}
    .catatan{margin-top:10px;font-size:11px;color:#555}
    .akhir{text-align:center;margin-top:14px;font-size:11px}
  </style></head><body>
    <h1>LIVORA</h1>
    <h2>${escapeHtml(data.judul)}</h2>
    <div class="garis"></div>
    <div class="baris"><span class="label">Nomor</span><span>${escapeHtml(data.nomor)}</span></div>
    ${baris}
    ${total}
    ${catatan}
    <div class="garis"></div>
    <div class="akhir">Terima kasih telah menggunakan Livora</div>
  </body></html>`);
  halaman.document.close();
  halaman.focus();
  halaman.print();
  return true;
}
