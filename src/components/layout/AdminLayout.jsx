import { useState, useEffect } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  ShieldCheck,
  LogOut,
  LayoutDashboard,
  Recycle,
  Gift,
  BookOpen,
  Mail,
  Menu,
  X,
  Folder,
  Layers,
  Package,
  HelpCircle,
  Target,
  Users,
  Bell,
  Scale,
  UserCog,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { getAdminStatsApi } from '../../api/admin';
import Modal from '../common/Modal';

/**
 * Layout area admin (semua route /admin/*).
 *
 *  - Topbar putih: tombol menu (mobile) + breadcrumb halaman + status operasi
 *    + lonceng antrean + sesi admin + Keluar.
 *  - Sidebar hijau tua: brand Livora + menu CMS (badge angka antrean).
 *  - Konten halaman lewat <Outlet />; footer slim khusus admin.
 *
 * Navbar/Footer public TIDAK dirender untuk /admin/* (lihat App.jsx).
 * Daftar menu dikelola lewat array MENU di bawah ini.
 */

const MENU = [
  { type: 'link', to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  {
    type: 'group',
    id: 'verifikasi',
    label: 'Verifikasi',
    items: [
      {
        to: '/admin/verifikasi/setor',
        label: 'Verifikasi Setor Sampah',
        icon: Recycle,
        countKey: 'pending_setor',
      },
      {
        to: '/admin/verifikasi/reward',
        label: 'Verifikasi Tukar Reward',
        icon: Gift,
        countKey: 'pending_reward',
      },
    ],
  },
  {
    type: 'group',
    id: 'konten',
    label: 'Konten & Edukasi',
    items: [
      { to: '/admin/artikel', label: 'Artikel', icon: BookOpen },
      { to: '/admin/gamifikasi/kuis', label: 'Kuis Harian', icon: HelpCircle },
      { to: '/admin/gamifikasi/misi', label: 'Misi Member', icon: Target },
    ],
  },
  {
    type: 'group',
    id: 'master',
    label: 'Master Data',
    items: [
      { to: '/admin/master/kategori', label: 'Kategori Sampah', icon: Folder },
      { to: '/admin/master/jenis', label: 'Jenis Sampah', icon: Layers },
      { to: '/admin/master/nilai-tukar', label: 'Nilai Tukar Koin', icon: Scale },
      { to: '/admin/master/reward', label: 'Katalog Reward', icon: Package },
    ],
  },
  {
    type: 'group',
    id: 'sistem',
    label: 'Komunikasi & Sistem',
    items: [
      {
        to: '/admin/pesan',
        label: 'Pesan Kontak',
        icon: Mail,
        countKey: 'pesan_belum_dibaca',
      },
      { to: '/admin/pengguna', label: 'Pengguna / Member', icon: Users },
      { to: '/admin/profil', label: 'Profil Admin', icon: UserCog },
    ],
  },
];

/** Cocokkan path aktif dengan menu, termasuk halaman turunan di bawahnya. */
function menuAktif(pathname, to) {
  return pathname === to || pathname.startsWith(`${to}/`);
}

/** Label singkat untuk identitas CMS di topbar. */
const CMS_NAME = 'Livora CMS';

export default function AdminLayout() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [counts, setCounts] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  // Grup menu bisa dibuka-tutup. Saat pindah halaman, grup yang memuat
  // halaman aktif otomatis dibuka supaya navigasi langsung tetap terlihat.
  const [openGroups, setOpenGroups] = useState(() => {
    const awal = {};
    MENU.forEach((item) => {
      if (item.type === 'group') {
        awal[item.id] = item.items.some((sub) => menuAktif(location.pathname, sub.to));
      }
    });
    return awal;
  });
  const [pathMenu, setPathMenu] = useState(location.pathname);

  if (pathMenu !== location.pathname) {
    setPathMenu(location.pathname);
    const grupAktif = MENU.find(
      (item) =>
        item.type === 'group' && item.items.some((sub) => menuAktif(location.pathname, sub.to)),
    );
    if (grupAktif && !openGroups[grupAktif.id]) {
      setOpenGroups({ ...openGroups, [grupAktif.id]: true });
    }
  }

  const toggleGroup = (id) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const loadCounts = () =>
    getAdminStatsApi()
      .then((data) => {
        setCounts(data);
        return data;
      })
      .catch(() => null);

  // Badge angka diperbarui tiap pindah halaman...
  useEffect(() => {
    if (!isAdmin) return;
    loadCounts();
  }, [isAdmin, location.pathname]);

  // ...dan saat ada aksi verifikasi/baca pesan (event dari sub-halaman).
  useEffect(() => {
    if (!isAdmin) return;
    const refresh = () => loadCounts();
    window.addEventListener('livora:stats-changed', refresh);
    return () => window.removeEventListener('livora:stats-changed', refresh);
  }, [isAdmin]);

  const handleLogout = () => {
    // Logout selektif: hanya sesi admin yang dihapus (AuthContext).
    // Sesi member (kalau ada) tetap utuh.
    setLogoutOpen(false);
    logout();
    navigate('/admin/login');
  };

  const totalPending =
    (counts?.pending_setor ?? 0) + (counts?.pending_reward ?? 0) + (counts?.pesan_belum_dibaca ?? 0);

  // Judul halaman ditampilkan di konten, bukan di topbar.

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        backgroundColor: '#F7FAF7',
      }}
    >
      {/* ---------------- Topbar admin ---------------- */}
      {/* Header IKUT scroll (tidak sticky/nyangkut) sesuai feedback admin. */}
      <header
        style={{
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #E4EAE3',
          boxShadow: '0 1px 3px rgba(23, 41, 26, 0.04)',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            height: '64px',
          }}
        >
          {/* Kiri: tombol menu (mobile) + identitas CMS. Judul halaman ada di konten. */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            {isAdmin && (
              <button
                type="button"
                className="admin-menu-btn"
                onClick={() => setSidebarOpen((open) => !open)}
                aria-label="Buka/tutup menu admin"
              >
                {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            )}

            <Link
              to="/admin/dashboard"
              aria-label="Livora CMS, buka dashboard"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                minWidth: 0,
                color: '#1F6E38',
                fontSize: '0.94rem',
                fontWeight: 800,
                letterSpacing: '-0.2px',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
              }}
            >
              {CMS_NAME}
            </Link>
          </div>

          {/* Kanan: lonceng antrean + sesi admin + Keluar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              flexShrink: 0,
            }}
          >
            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => navigate('/admin/verifikasi/setor')}
                  aria-label={`Antrean menunggu verifikasi: ${totalPending}`}
                  style={{
                    position: 'relative',
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    border: '1px solid #E4EAE3',
                    backgroundColor: '#ffffff',
                    color: '#3C4A3E',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <Bell size={17} />
                  {totalPending > 0 && (
                    <>
                      {/* Cincin larik berdenyut: tanda ada tugas tertunda */}
                      <span
                        className="lonceng-denting"
                        style={{
                          position: 'absolute',
                          inset: '-3px',
                          borderRadius: '12px',
                          border: '2px solid rgba(192, 57, 43, 0.55)',
                          animation: 'loncengDenting 2s ease-out infinite',
                          pointerEvents: 'none',
                        }}
                      />
                      <span
                        style={{
                          position: 'absolute',
                          top: '-5px',
                          right: '-5px',
                          minWidth: '17px',
                          height: '17px',
                          padding: '0 4px',
                          borderRadius: '999px',
                          backgroundColor: '#C0392B',
                          color: '#ffffff',
                          fontSize: '0.65rem',
                          fontWeight: 800,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {totalPending}
                      </span>
                    </>
                  )}
                </button>

                <span
                  className="md-hidden"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '9px',
                    fontSize: '0.82rem',
                    color: '#3C4A3E',
                  }}
                >
                  <span
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '999px',
                      backgroundColor: '#E6F4EA',
                      border: '1px solid #CBE7D3',
                      color: '#1F6E38',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: '0.8rem',
                    }}
                  >
                    {(user?.name || 'A')
                      .split(' ')
                      .map((part) => part[0])
                      .slice(0, 2)
                      .join('')
                      .toUpperCase()}
                  </span>
                  <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.25 }}>
                    <strong style={{ fontWeight: 700, color: '#17291A' }}>
                      {user?.name || 'Administrator'}
                    </strong>
                    <span style={{ fontSize: '0.72rem', color: '#76877A' }}>Admin</span>
                  </span>
                </span>

                <button
                  type="button"
                  className="admin-topbar-btn"
                  onClick={() => setLogoutOpen(true)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '7px',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    color: '#A93226',
                    backgroundColor: '#ffffff',
                    border: '1px solid #F3D3CE',
                    padding: '8px 15px',
                    borderRadius: '999px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <LogOut size={14} />
                  Keluar
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ---------------- Area: sidebar + konten ---------------- */}
      <div style={{ display: 'flex', flex: 1 }}>
        {isAdmin && (
          <>
            <aside
              className={`admin-sidebar${sidebarOpen ? ' is-open' : ''}`}
              aria-label="Menu admin CMS"
            >
              {/* Brand di dalam sidebar */}
              <Link
                to="/admin/dashboard"
                onClick={() => setSidebarOpen(false)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  textDecoration: 'none',
                  padding: '4px 8px 2px',
                }}
              >
                <span
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    backgroundColor: '#E6F4EA',
                    border: '1px solid #CBE7D3',
                    color: '#2E7D32',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <ShieldCheck size={20} />
                </span>
                <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
                  <strong
                    style={{
                      color: '#17291A',
                      fontSize: '1.02rem',
                      fontWeight: '800',
                      letterSpacing: '-0.3px',
                    }}
                  >
                    Livora
                  </strong>
                  <span
                    style={{
                      fontSize: '0.64rem',
                      fontWeight: 800,
                      color: '#2E7D32',
                      textTransform: 'uppercase',
                      letterSpacing: '1px',
                    }}
                  >
                    Admin Panel
                  </span>
                </span>
              </Link>

              <nav
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2px',
                  marginTop: '16px',
                }}
              >
                {MENU.map((item) => {
                  if (item.type === 'group') {
                    const terbuka = !!openGroups[item.id];
                    const adaAktif = item.items.some((sub) =>
                      menuAktif(location.pathname, sub.to),
                    );
                    return (
                      <div key={item.id} className="admin-menu-group">
                        <button
                          type="button"
                          className={`admin-menu-group-toggle${adaAktif ? ' has-active' : ''}`}
                          onClick={() => toggleGroup(item.id)}
                          aria-expanded={terbuka}
                          aria-controls={`admin-group-${item.id}`}
                        >
                          <span>{item.label}</span>
                          <ChevronDown size={14} aria-hidden="true" />
                        </button>
                        <div
                          id={`admin-group-${item.id}`}
                          className={`admin-menu-group-items${terbuka ? ' is-open' : ''}`}
                          aria-hidden={!terbuka}
                          inert={!terbuka}
                        >
                          <div className="admin-menu-group-inner">
                            {item.items.map((sub) => {
                              const Icon = sub.icon;
                              const active = menuAktif(location.pathname, sub.to);
                              const count = sub.countKey ? counts?.[sub.countKey] ?? 0 : null;
                              return (
                                <Link
                                  key={sub.to}
                                  to={sub.to}
                                  className={`admin-menu-item${active ? ' active' : ''}`}
                                  onClick={() => setSidebarOpen(false)}
                                >
                                  <Icon size={17} />
                                  <span>{sub.label}</span>
                                  {count !== null && count > 0 && (
                                    <span className="admin-menu-badge">{count}</span>
                                  )}
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  }

                  const Icon = item.icon;
                  const active = menuAktif(location.pathname, item.to);

                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={`admin-menu-item${active ? ' active' : ''}`}
                      onClick={() => setSidebarOpen(false)}
                    >
                      <Icon size={17} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>

              <div
                style={{
                  marginTop: '24px',
                  padding: '12px',
                  borderRadius: '12px',
                  backgroundColor: '#F7FAF7',
                  border: '1px solid #E4EAE3',
                  fontSize: '0.72rem',
                  color: '#6B7D6E',
                  lineHeight: 1.65,
                }}
              >
                <div style={{ fontWeight: '700', color: '#17291A', marginBottom: '2px' }}>
                  Livora CMS
                </div>
                Bank sampah offline, satu titik kumpul yang dikelola admin.
              </div>
            </aside>

            {sidebarOpen && (
              <div
                className="admin-sidebar-overlay"
                onClick={() => setSidebarOpen(false)}
                aria-hidden="true"
              />
            )}
          </>
        )}

        {/* Kolom kanan: konten + footer */}
        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div className="admin-content" style={{ flex: '1 0 auto' }}>
            <Outlet />
          </div>

          <footer
            style={{
              borderTop: '1px solid #E4EAE3',
              backgroundColor: '#ffffff',
              padding: '16px 0',
            }}
          >
            <div
              className="container"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '8px',
                fontSize: '0.78rem',
                color: '#9AAB9D',
              }}
            >
              <span>Hak Cipta 2026 Livora, Panel Administrator CMS</span>
              <span>Bank Sampah Offline · Daur Ulang Digital</span>
            </div>
          </footer>
        </div>
      </div>

      {/* Konfirmasi keluar: cegah logout tidak sengaja saat mengelola data. */}
      <Modal
        isOpen={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        title="Keluar dari CMS?"
        subtitle="Sesi admin di perangkat ini akan berakhir."
        maxWidth="430px"
        footer={
          <>
            <button
              type="button"
              onClick={() => setLogoutOpen(false)}
              style={{
                padding: '9px 18px',
                borderRadius: '999px',
                border: '1px solid #E4EAE3',
                backgroundColor: '#ffffff',
                color: '#4A5D4D',
                fontSize: '0.84rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleLogout}
              style={{
                padding: '9px 18px',
                borderRadius: '999px',
                border: 'none',
                backgroundColor: '#A93226',
                color: '#ffffff',
                fontSize: '0.84rem',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Ya, keluar
            </button>
          </>
        }
      >
        <p style={{ fontSize: '0.9rem', color: '#4A5D4D', lineHeight: 1.7, margin: 0 }}>
          Kamu perlu masuk kembali dengan akun admin untuk mengelola Livora.
          Pastikan semua perubahan sudah tersimpan sebelum keluar.
        </p>
      </Modal>
    </div>
  );
}
