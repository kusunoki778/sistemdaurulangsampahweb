import { jsPDF } from 'jspdf';

/**
 * Bangun file PDF struk kasir 80 mm lalu unduh.
 *
 * Formatnya mengikuti struk belanja: nama toko di tengah, garis putus-putus,
 * baris keterangan kanan-kiri, total di bawah, lalu penutup. Huruf monospace
 * supaya rapi. Pembuatan dilakukan di browser, jadi backend tidak terbebani.
 */

const LEBAR_MM = 80;
const MARGIN_MM = 5;
const BARIS_MM = 4.6;

function teks(value) {
  return String(value ?? '-');
}

/**
 * @param {{judul: string, nomor: string, baris: Array<[string, string]>, total?: [string, string], catatan?: string}} data
 * @returns {string} nama file yang diunduh
 */
export function unduhStrukPdf(data) {
  const isi = data.baris.filter(Boolean);
  const tinggiMm =
    40 + isi.length * BARIS_MM + (data.total ? 12 : 0) + (data.catatan ? 12 : 0) + 20;

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [LEBAR_MM, tinggiMm],
  });

  pdf.setFont('courier', 'normal');

  let y = MARGIN_MM + 4;
  const tengah = LEBAR_MM / 2;
  const kiri = MARGIN_MM;
  const kanan = LEBAR_MM - MARGIN_MM;

  pdf.setFontSize(13);
  pdf.setFont('courier', 'bold');
  pdf.text('LIVORA', tengah, y, { align: 'center' });

  y += 5;
  pdf.setFontSize(9);
  pdf.setFont('courier', 'normal');
  pdf.text(teks(data.judul), tengah, y, { align: 'center' });

  const garis = () => {
    y += 3;
    pdf.setLineWidth(0.2);
    pdf.setLineDashPattern([1, 1], 0);
    pdf.line(kiri, y, kanan, y);
    pdf.setLineDashPattern([], 0);
    y += 4;
  };

  const barisKiriKanan = (label, nilai, tebal = false) => {
    pdf.setFont('courier', tebal ? 'bold' : 'normal');
    pdf.setFontSize(9);
    pdf.text(teks(label), kiri, y);
    const maksNilai = kanan - kiri - 32;
    const potong = pdf.splitTextToSize(teks(nilai), maksNilai);
    pdf.text(potong, kanan, y, { align: 'right' });
    y += BARIS_MM + (potong.length > 1 ? (potong.length - 1) * 3.8 : 0);
  };

  garis();
  barisKiriKanan('Nomor', data.nomor);
  isi.forEach(([label, nilai]) => barisKiriKanan(label, nilai));

  if (data.total) {
    garis();
    barisKiriKanan(data.total[0], data.total[1], true);
  }

  if (data.catatan) {
    garis();
    pdf.setFont('courier', 'normal');
    pdf.setFontSize(8);
    const catatan = pdf.splitTextToSize(teks(data.catatan), kanan - kiri);
    pdf.text(catatan, kiri, y);
    y += catatan.length * 3.6 + 2;
  }

  garis();
  pdf.setFont('courier', 'normal');
  pdf.setFontSize(8);
  pdf.text('Terima kasih telah menggunakan Livora', tengah, y, { align: 'center' });

  const namaFile = `Struk-${teks(data.nomor).replace(/[^A-Za-z0-9-]/g, '')}.pdf`;
  pdf.save(namaFile);
  return namaFile;
}
