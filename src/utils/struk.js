/**
 * Pratinjau struk lalu unduh sebagai PDF.
 *
 * Alurnya: klik Cetak membuka halaman pratinjau struk (80 mm, gaya struk
 * kasir). Dari halaman itu admin menekan "Unduh PDF", dan browser membuka
 * dialog print dengan tujuan "Simpan sebagai PDF". Tidak perlu library PDF
 * tambahan, jadi tetap ringan di server dan hasilnya bisa diperiksa dulu.
 */

function escapeHtml(nilai) {
  return String(nilai ?? '-')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * @param {{judul: string, nomor: string, baris: Array<[string, string]>, total?: [string, string], catatan?: string}} data
 * @returns {boolean} false bila jendela pratinjau diblokir browser
 */
export function bukaPratinjauStruk(data) {
  const jendela = window.open('', '_blank', 'noopener,noreferrer,width=460,height=760');
  if (!jendela) return false;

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

  jendela.document.write(`<!doctype html><html lang="id"><head><meta charset="utf-8">
  <title>${escapeHtml(data.judul)} ${escapeHtml(data.nomor)}</title><style>
    *{box-sizing:border-box}
    body{margin:0;background:#EEF1EC;font-family:'Segoe UI',system-ui,sans-serif;color:#17291A}
    .bilah{position:sticky;top:0;display:flex;justify-content:space-between;align-items:center;gap:12px;
      padding:14px 18px;background:#ffffff;border-bottom:1px solid #DDE4DA}
    .bilah h1{font-size:15px;margin:0}
    .bilah p{margin:2px 0 0;font-size:12px;color:#5C6B5F}
    .aksi{display:flex;gap:8px}
    .aksi button{font:inherit;font-size:13px;font-weight:600;padding:9px 16px;border-radius:10px;cursor:pointer;
      border:1px solid #CFE3CF;background:#F3F5F2;color:#256E2B}
    .aksi button.utama{background:#2E7D32;border-color:#2E7D32;color:#ffffff}
    .panggung{display:flex;justify-content:center;padding:24px 16px 40px}
    .struk{width:80mm;background:#ffffff;padding:6mm 4mm;font:12px/1.55 'Courier New',monospace;color:#111;
      box-shadow:0 6px 18px rgba(23,41,26,.12)}
    .struk h2{text-align:center;font-size:15px;letter-spacing:1px;margin:0 0 2px}
    .struk h3{text-align:center;font-size:11px;font-weight:400;margin:0 0 10px}
    .garis{border-top:1px dashed #111;margin:8px 0}
    .baris{display:flex;justify-content:space-between;gap:10px;margin:4px 0}
    .label{color:#555}
    .total{font-weight:700}
    .catatan{margin-top:10px;font-size:11px;color:#555}
    .akhir{text-align:center;margin-top:14px;font-size:11px}
    @media print{
      @page{size:80mm auto;margin:4mm}
      body{background:#ffffff}
      .bilah{display:none}
      .panggung{padding:0}
      .struk{width:auto;box-shadow:none;padding:0}
    }
  </style></head><body>
    <div class="bilah">
      <div>
        <h1>Pratinjau struk</h1>
        <p>Periksa isinya, lalu unduh PDF. Ukuran kertas 80 mm.</p>
      </div>
      <div class="aksi">
        <button type="button" onclick="window.close()">Tutup</button>
        <button type="button" class="utama" onclick="window.print()">Unduh PDF</button>
      </div>
    </div>
    <div class="panggung">
      <div class="struk">
        <h2>LIVORA</h2>
        <h3>${escapeHtml(data.judul)}</h3>
        <div class="garis"></div>
        <div class="baris"><span class="label">Nomor</span><span>${escapeHtml(data.nomor)}</span></div>
        ${baris}
        ${total}
        ${catatan}
        <div class="garis"></div>
        <div class="akhir">Terima kasih telah menggunakan Livora</div>
      </div>
    </div>
  </body></html>`);
  jendela.document.close();
  jendela.focus();
  return true;
}
