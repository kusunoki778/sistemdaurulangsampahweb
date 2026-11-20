import { useCallback, useEffect, useState } from 'react';
import Button from '../common/Button';
import Input from '../common/Input';
import { User, Lock, Mail, Phone, Eye, EyeOff, RotateCw, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { getCaptchaApi } from '../../api/auth';

/**
 * Form autentikasi tunggal untuk Login & Register.
 * - Member: tab segmented "Masuk | Daftar" (toggle lokal, atau navigasi route
 *   lewat onModeChange bila halaman induk menyediakannya).
 * - Admin: form masuk saja, tanpa tab, tanpa pendaftaran.
 * Tanpa chip demo login & tanpa batas panjang password (permintaan pemilik proyek).
 */
export default function AuthForm({
  initialMode = 'login',
  onSuccess,
  onModeChange,
  accentColor = '#2E7D32',
}) {
  const { login, register } = useAuth();
  const isAdminMode = initialMode === 'admin';
  const [isRegister, setIsRegister] = useState(initialMode === 'register');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [captcha, setCaptcha] = useState(null);
  const [captchaJawaban, setCaptchaJawaban] = useState('');
  const [captchaLoading, setCaptchaLoading] = useState(false);
  const [captchaError, setCaptchaError] = useState(null);
  // Login admin memakai centang "Saya bukan robot" lalu captcha gambar.
  // Tidak ada verifikasi otomatis yang membuat admin menunggu.
  const [robotChecked, setRobotChecked] = useState(false);

  const [form, setForm] = useState({
    username: '',
    password: '',
    name: '',
    email: '',
    no_hp: '',
  });

  const muatCaptcha = useCallback(async () => {
    try {
      const res = await getCaptchaApi();
      if (res?.data?.token) {
        setCaptcha(res.data);
        setCaptchaJawaban('');
        setCaptchaError(null);
      } else {
        setCaptcha(null);
        setCaptchaError('Verifikasi tidak tersedia. Muat ulang lalu coba lagi.');
      }
    } catch (err) {
      setCaptcha(null);
      setCaptchaError(err.message || 'Gagal memuat verifikasi. Periksa koneksi Anda.');
    } finally {
      setCaptchaLoading(false);
    }
  }, []);

  // Dipakai tombol: kosongkan gambar lama supaya status memuat terlihat jelas.
  const gantiCaptcha = () => {
    setCaptcha(null);
    setCaptchaJawaban('');
    setCaptchaLoading(true);
    muatCaptcha();
  };

  // Verifikasi keamanan hanya untuk admin. Login member di aplikasi mobile
  // tidak memakai verifikasi tambahan.
  //
  // Admin cukup mencentang "Saya bukan robot" lalu mengetik huruf pada
  // gambar captcha. Tidak ada widget pihak ketiga yang bisa membuat form
  // berhenti di "Memuat verifikasi keamanan...".
  useEffect(() => {
    if (!isAdminMode) return undefined;

    let aktif = true;

    getCaptchaApi()
      .then((res) => {
        if (!aktif) return;
        if (res?.data?.token) {
          setCaptcha(res.data);
          setCaptchaJawaban('');
          setCaptchaError(null);
        } else {
          setCaptcha(null);
          setCaptchaError('Soal verifikasi tidak tersedia. Muat ulang lalu coba lagi.');
        }
      })
      .catch((err) => {
        if (!aktif) return;
        setCaptcha(null);
        setCaptchaError(err.message || 'Gagal memuat verifikasi. Periksa koneksi Anda.');
      })
      .finally(() => {
        if (aktif) setCaptchaLoading(false);
      });

    return () => {
      aktif = false;
    };
  }, [isAdminMode]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError(null);
  };

  const switchMode = (registerMode) => {
    if (registerMode === isRegister) return;
    setIsRegister(registerMode);
    setError(null);
    setShowPassword(false);
    if (onModeChange) onModeChange(registerMode ? 'register' : 'login');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Admin wajib mencentang "Saya bukan robot" lalu mengetik kode captcha.
    if (isAdminMode) {
      if (!robotChecked) {
        setError('Centang "Saya bukan robot" terlebih dahulu.');
        return;
      }
      if (!captcha?.token) {
        setError('Verifikasi belum siap. Muat ulang lalu coba lagi.');
        return;
      }
      if (!captchaJawaban.trim()) {
        setError('Kode verifikasi keamanan wajib diisi.');
        return;
      }
    }

    setLoading(true);

    const result = isRegister
      ? await register({
          name: form.name,
          username: form.username,
          email: form.email,
          password: form.password,
          no_hp: form.no_hp,
        })
      : await login(
          form.username,
          form.password,
          isAdminMode
            ? {
                captcha_token: captcha.token,
                captcha_jawaban: captchaJawaban.trim(),
              }
            : {}
        );

    setLoading(false);

    if (result.success) {
      if (onSuccess) onSuccess(result.user);
    } else {
      setError(result.message || 'Terjadi kesalahan, silakan coba lagi.');

      // Token verifikasi sekali pakai. Setelah percobaan gagal, minta token
      // atau soal baru supaya percobaan berikutnya benar-benar segar.
      if (isAdminMode) {
        setCaptchaJawaban('');
        gantiCaptcha();
      }
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Tab Masuk | Daftar, hanya untuk alur member */}
      {!isAdminMode && (
        <div className="auth-tab" role="tablist" aria-label="Pilih masuk atau daftar">
          <button
            type="button"
            role="tab"
            aria-selected={!isRegister}
            className={isRegister ? undefined : 'auth-tab-active'}
            onClick={() => switchMode(false)}
          >
            Masuk
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isRegister}
            className={isRegister ? 'auth-tab-active' : undefined}
            onClick={() => switchMode(true)}
          >
            Daftar
          </button>
        </div>
      )}

      {error && (
        <div
          style={{
            backgroundColor: '#fef2f2',
            border: '1px solid #F3D3CE',
            borderRadius: '10px',
            padding: '10px 14px',
            color: '#A93226',
            fontSize: '0.85rem',
            marginBottom: '16px',
          }}
        >
          {error}
        </div>
      )}

      {isRegister && (
        <>
          <Input
            label="Nama Lengkap"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Contoh: Budi Santoso"
            required
            leftIcon={<User size={18} />}
          />
          <Input
            label="Email"
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="budi@example.com"
            required
            leftIcon={<Mail size={18} />}
          />
        </>
      )}

      <Input
        label="Username"
        name="username"
        value={form.username}
        onChange={handleChange}
        placeholder="Masukkan username"
        required
        leftIcon={<User size={18} />}
      />

      <Input
        label="Password"
        type={showPassword ? 'text' : 'password'}
        name="password"
        value={form.password}
        onChange={handleChange}
        placeholder="Masukkan password"
        required
        leftIcon={<Lock size={18} />}
        className="auth-password-input"
        helperText={isRegister ? 'Gunakan password yang mudah Anda ingat.' : undefined}
        rightElement={
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
            title={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '30px',
              height: '30px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: 'transparent',
              color: '#9AAB9D',
              cursor: 'pointer',
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.color = '#2E7D32';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.color = '#9AAB9D';
            }}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        }
      />

      {isAdminMode && (
        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 14px',
            marginBottom: '12px',
            border: `1.5px solid ${robotChecked ? '#2E7D32' : '#C2CEC5'}`,
            borderRadius: '12px',
            backgroundColor: robotChecked ? '#EDF6EE' : '#fff',
            cursor: 'pointer',
            fontSize: '0.9rem',
            color: '#1E4B21',
            fontWeight: 600,
          }}
        >
          <input
            type="checkbox"
            checked={robotChecked}
            onChange={(e) => {
              setRobotChecked(e.target.checked);
              setError(null);
            }}
            style={{ width: '18px', height: '18px', accentColor: '#2E7D32' }}
          />
          Saya bukan robot
        </label>
      )}

      {isAdminMode && robotChecked && (
        <div
          role="group"
          aria-labelledby="captcha-label"
          style={{
            border: '1.5px solid #D7E2D9',
            borderRadius: '12px',
            padding: '14px',
            marginBottom: '16px',
            backgroundColor: '#F7FAF7',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              marginBottom: '10px',
            }}
          >
            <label
              id="captcha-label"
              htmlFor="captcha-jawaban"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                color: '#1E4B21',
                fontSize: '0.9rem',
                fontWeight: 600,
              }}
            >
              <ShieldCheck size={18} aria-hidden="true" />
              Verifikasi Keamanan
            </label>
            <button
              type="button"
              onClick={gantiCaptcha}
              disabled={captchaLoading}
              aria-label="Muat ulang gambar captcha"
              title="Muat ulang gambar captcha"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                minHeight: '44px',
                padding: '8px 12px',
                borderRadius: '10px',
                border: '1px solid #C2CEC5',
                backgroundColor: '#fff',
                color: '#2E7D32',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: captchaLoading ? 'not-allowed' : 'pointer',
                opacity: captchaLoading ? 0.7 : 1,
              }}
            >
              <RotateCw
                size={16}
                aria-hidden="true"
                style={{
                  transform: captchaLoading ? 'rotate(180deg)' : 'none',
                  transition: 'transform 0.2s ease',
                }}
              />
              {captchaLoading ? 'Memuat' : 'Ganti gambar'}
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {captcha?.gambar ? (
              <img
                src={captcha.gambar}
                alt="Gambar verifikasi keamanan berisi lima karakter"
                width="220"
                height="78"
                style={{
                  alignSelf: 'center',
                  maxWidth: '100%',
                  height: 'auto',
                  borderRadius: '10px',
                  border: '1.5px solid #C2CEC5',
                  backgroundColor: '#fff',
                }}
              />
            ) : (
              <div
                aria-live="polite"
                style={{
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: '1.5px solid #C2CEC5',
                  backgroundColor: '#fff',
                  color: '#17291A',
                  fontSize: '0.95rem',
                  fontWeight: 600,
                  textAlign: 'center',
                }}
              >
                {captcha?.pertanyaan || (captchaError ? 'Verifikasi tidak tersedia' : 'Memuat gambar')}
              </div>
            )}
            <input
              id="captcha-jawaban"
              name="captcha_jawaban"
              type="text"
              inputMode="text"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={5}
              value={captchaJawaban}
              onChange={(e) => {
                setCaptchaJawaban(e.target.value.toUpperCase());
                if (captchaError) setCaptchaError(null);
              }}
              placeholder="Ketik kode di gambar"
              disabled={captchaLoading || !captcha}
              aria-describedby={captchaError ? 'captcha-helper captcha-error' : 'captcha-helper'}
              style={{
                width: '100%',
                minHeight: '44px',
                padding: '10px 12px',
                borderRadius: '10px',
                border: `1.5px solid ${captchaError ? '#C0392B' : '#C2CEC5'}`,
                backgroundColor: captchaLoading || !captcha ? '#F1F4F1' : '#fff',
                color: '#17291A',
                fontSize: '1rem',
                fontWeight: 700,
                letterSpacing: '0.3em',
                textTransform: 'uppercase',
                outline: 'none',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#2E7D32';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(46, 125, 50, 0.18)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = captchaError ? '#C0392B' : '#C2CEC5';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
          </div>

          <p
            id="captcha-helper"
            style={{ margin: '8px 0 0', color: '#76877A', fontSize: '0.8rem' }}
          >
            Ketik lima karakter pada gambar, tanpa spasi. Tidak terbaca jelas? Tekan ganti gambar.
          </p>

          {captchaError && (
            <p
              id="captcha-error"
              role="alert"
              style={{ margin: '6px 0 0', color: '#C0392B', fontSize: '0.8rem' }}
            >
              {captchaError}
            </p>
          )}
        </div>
      )}

      {isRegister && (
        <Input
          label="Nomor WhatsApp / HP"
          name="no_hp"
          value={form.no_hp}
          onChange={handleChange}
          placeholder="08123456789"
          leftIcon={<Phone size={18} />}
        />
      )}

      <div style={{ textAlign: 'center' }}>
        <Button
          type="submit"
          variant="primary"
          style={{
            width: isAdminMode ? 'auto' : '100%',
            padding: isAdminMode ? '10px 44px' : undefined,
            display: isAdminMode ? 'inline-flex' : undefined,
            marginTop: '8px',
            backgroundColor: accentColor,
          }}
          loading={loading}
        >
          {isAdminMode
            ? 'Masuk'
            : isRegister
              ? 'Buat Akun Sekarang'
              : 'Masuk ke Akun'}
        </Button>
      </div>
    </form>
  );
}
