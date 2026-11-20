import { useEffect, useRef, useState } from 'react';

/**
 * Widget Turnstile dari Cloudflare untuk login admin.
 *
 * Alurnya: widget menghasilkan token sekali pakai, token dikirim bersama
 * kredensial, lalu server memverifikasinya ke Cloudflare. Token tidak bisa
 * dipakai dua kali dan berumur pendek.
 *
 * Skrip Cloudflare dimuat hanya sekali per halaman, dan hanya bila site key
 * tersedia. Kalau Turnstile tidak aktif (server mengirim site key kosong),
 * komponen ini tidak merender apa pun dan form kembali memakai captcha lokal.
 */
let janjiSkrip = null;

function muatSkripTurnstile() {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.turnstile) return Promise.resolve(true);

  if (!janjiSkrip) {
    janjiSkrip = new Promise((resolve) => {
      const skrip = document.createElement('script');
      skrip.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      skrip.async = true;
      skrip.defer = true;
      skrip.onload = () => resolve(true);
      skrip.onerror = () => resolve(false);
      document.head.appendChild(skrip);
    });
  }

  return janjiSkrip;
}

export default function TurnstileWidget({ siteKey, onToken, onExpired }) {
  const wadahRef = useRef(null);
  const idWidgetRef = useRef(null);
  const tokenRef = useRef(onToken);
  const expiredRef = useRef(onExpired);
  const [status, setStatus] = useState('memuat');

  // Simpan callback terbaru di ref lewat efek, bukan saat render, supaya
  // widget tidak perlu dirender ulang setiap kali induknya membuat fungsi baru.
  useEffect(() => {
    tokenRef.current = onToken;
    expiredRef.current = onExpired;
  }, [onToken, onExpired]);

  useEffect(() => {
    if (!siteKey) return undefined;

    let dibatalkan = false;

    muatSkripTurnstile().then((siap) => {
      if (dibatalkan) return;

      if (!siap || !window.turnstile || !wadahRef.current) {
        setStatus('gagal');
        return;
      }

      idWidgetRef.current = window.turnstile.render(wadahRef.current, {
        sitekey: siteKey,
        theme: 'light',
        language: 'id',
        // action dan cData membantu penelusuran token di sisi Cloudflare,
        // jadi saat ada keluhan kita tahu halaman mana yang dipakai.
        action: 'login_admin',
        cData: `${window.location.pathname}`,
        callback: (token) => {
          setStatus('siap');
          if (tokenRef.current) tokenRef.current(token);
        },
        'expired-callback': () => {
          if (expiredRef.current) expiredRef.current();
        },
        'error-callback': () => {
          setStatus('gagal');
        },
      });

      setStatus('siap');
    });

    return () => {
      dibatalkan = true;
      if (window.turnstile && idWidgetRef.current !== null) {
        try {
          window.turnstile.remove(idWidgetRef.current);
        } catch {
          // Abaikan: widget bisa sudah dilepas oleh Cloudflare.
        }
        idWidgetRef.current = null;
      }
    };
  }, [siteKey]);

  if (!siteKey) return null;

  return (
    <div style={{ marginBottom: '16px' }}>
      <div ref={wadahRef} />
      {status === 'memuat' && (
        <p style={{ margin: '8px 0 0', color: '#76877A', fontSize: '0.8rem' }}>
          Memuat verifikasi keamanan...
        </p>
      )}
      {status === 'siap' && (
        <p style={{ margin: '8px 0 0', color: '#76877A', fontSize: '0.78rem', lineHeight: 1.5 }}>
          Verifikasi keamanan memakai Cloudflare Turnstile untuk melindungi login
          admin. Seluruh tindakan admin tercatat di sistem log.
        </p>
      )}
      {status === 'gagal' && (
        <p style={{ margin: '8px 0 0', color: '#C0392B', fontSize: '0.8rem' }}>
          Verifikasi keamanan tidak dapat dimuat. Periksa koneksi Anda lalu muat ulang halaman.
        </p>
      )}
    </div>
  );
}
