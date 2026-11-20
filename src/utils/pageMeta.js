/**
 * SEO ringan untuk React/Vite (client-side).
 * Dipanggil di dalam useEffect setiap halaman publik supaya
 * document.title dan meta description unik per halaman.
 */
export function setHalamanMeta(judul, deskripsi) {
  if (judul) {
    document.title = `${judul} | Livora`;
  }

  const meta = document.querySelector('meta[name="description"]');

  if (meta && deskripsi) {
    meta.setAttribute('content', deskripsi);
  }
}
