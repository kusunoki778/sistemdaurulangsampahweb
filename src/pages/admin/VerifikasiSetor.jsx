import { useState, useEffect, useMemo, useCallback } from 'react';
import QRCode from 'qrcode';
import {
  RefreshCw,
  QrCode,
  Search,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  UserRound,
  Inbox,
  ReceiptText,
  Download,
} from 'lucide-react';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import DataTable from '../../components/admin/DataTable';
import { formatCoins, formatNumber } from '../../utils/helpers';
import {
  getAdminSetorSampahApi,
  createAdminSetorApi,
  reissueSetorQrApi,
  selesaikanSetorApi,
  batalkanSetorApi,
  getAdminUsersApi,
  getAdminJenisApi,
} from '../../api/admin';
import { useConfirm } from '../../hooks/useConfirm';
import { unduhStrukPdf } from '../../utils/struk';
import AdminPageHeader from './AdminPageHeader';

const CARD = {
  backgroundColor: '#ffffff',
  borderRadius: '16px',
  border: '1px solid #E4EAE3',
  padding: '20px',
};

const STATUS_VARIANT = {
  pending: 'gray',
  menunggu_konfirmasi: 'coin',
  approved: 'green',
  rejected: 'danger',
};

const STATUS_LABEL = {
  pending: 'Menunggu Verifikasi',
  menunggu_konfirmasi: 'Menunggu Konfirmasi',
  approved: 'Diterima',
  rejected: 'Ditolak',
};

const STATUS_OPTIONS = [
  { label: 'Semua status', value: '' },
  { label: 'Menunggu Verifikasi', value: 'pending' },
  { label: 'Menunggu konfirmasi', value: 'menunggu_konfirmasi' },
  { label: 'Diterima', value: 'approved' },
  { label: 'Ditolak', value: 'rejected' },
];

const ITEM_BARU = { jenis_sampah_id: '', jumlah: '' };

/**
 * Verifikasi Setor Sampah (offline direct drop-off), /admin/verifikasi/setor
 *
 * Alur:
 * 1. Admin cari member lalu input jenis & berat sampah di drop point.
 * 2. Admin menekan "Setujui & Tampilkan QR", koin BELUM cair.
 * 3. Member memindai QR dari aplikasi, melihat rincian, lalu menekan Konfirmasi.
 * 4. Koin cair otomatis. Bila member tidak bisa scan, admin boleh memakai
 *    "Selesaikan Tanpa Konfirmasi" (tercatat sebagai settlement_method admin).
 */
export default function VerifikasiSetor({ showToast, showSuccess }) {
  const confirm = useConfirm();

  const [setorList, setSetorList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  const [jenisList, setJenisList] = useState([]);
  const [userQuery, setUserQuery] = useState('');
  const [userResults, setUserResults] = useState([]);
  const [userLoading, setUserLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [items, setItems] = useState([{ ...ITEM_BARU }]);
  const [catatan, setCatatan] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // { transaksi, qr, image, secondsLeft }
  const [qrState, setQrState] = useState(null);

  // Data struk setor yang sedang dipratinjau (null = modal tertutup).
  const [strukState, setStrukState] = useState(null);

  const loadSetorData = useCallback(() => {
    return getAdminSetorSampahApi({ status: filterStatus, search })
      .then((data) => {
        setSetorList(data);
        return data;
      })
      .catch((err) => {
        console.error(err);
        return [];
      })
      .finally(() => setLoading(false));
  }, [filterStatus, search]);

  useEffect(() => {
    loadSetorData();
  }, [loadSetorData]);

  // Debounce pencarian tabel agar tidak memanggil API tiap ketukan.
  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    getAdminJenisApi()
      .then(setJenisList)
      .catch((err) => console.error(err));
  }, []);

  // Pencarian member (autocomplete).
  useEffect(() => {
    const q = userQuery.trim();

    if (q.length < 2) {
      return undefined;
    }

    let aktif = true;

    const timer = setTimeout(() => {
      setUserLoading(true);

      getAdminUsersApi({ role: 'user', search: q })
        .then((data) => {
          if (aktif) setUserResults(data.slice(0, 8));
        })
        .catch(() => {
          if (aktif) setUserResults([]);
        })
        .finally(() => {
          if (aktif) setUserLoading(false);
        });
    }, 350);

    return () => {
      aktif = false;
      clearTimeout(timer);
    };
  }, [userQuery]);

  const jenisById = useMemo(
    () => Object.fromEntries(jenisList.map((jenis) => [String(jenis.id), jenis])),
    [jenisList]
  );

  const totalKoin = useMemo(
    () =>
      items.reduce((total, item) => {
        const jenis = jenisById[String(item.jenis_sampah_id)];
        const jumlah = Number(item.jumlah);

        if (!jenis || !Number.isFinite(jumlah) || jumlah <= 0) return total;

        return total + Number(jenis.koin_per_satuan) * jumlah;
      }, 0),
    [items, jenisById]
  );

  const qrToken = qrState?.qr?.token;

  useEffect(() => {
    if (!qrToken) return undefined;

    const timer = setInterval(() => {
      setQrState((prev) => {
        if (!prev || prev.secondsLeft <= 0) return prev;
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [qrToken]);

  useEffect(() => {
    if (!qrState?.transaksi?.id) return undefined;
    const idTransaksi = qrState.transaksi.id;
    let aktif = true;
    let selesai = false;
    const cekStatus = async () => {
      if (selesai) return;
      try {
        // Ambil data tanpa menyentuh state tabel: tabel hanya diperbarui
        // saat status transaksi ini berubah, supaya admin tidak terganggu.
        const data = await getAdminSetorSampahApi({ status: filterStatus, search });
        const terbaru = data.find((item) => item.id === idTransaksi);
        if (!aktif || !terbaru) return;
        if (['approved', 'rejected'].includes(terbaru.status_mentah)) {
          selesai = true;
          setSetorList(data);
          setQrState(null);
          if (showSuccess && terbaru.status_mentah === 'approved') {
            showSuccess('Setoran Dikonfirmasi', 'Scan member berhasil. Koin sudah masuk ke saldo member.');
          }
        }
      } catch {
        // Putaran berikutnya mencoba lagi tanpa mengganggu admin.
      }
    };
    const timer = setInterval(cekStatus, 3000);
    return () => {
      aktif = false;
      clearInterval(timer);
    };
  }, [qrState?.transaksi?.id, filterStatus, search, showSuccess]);

  const openQr = useCallback(async (transaksi, qr) => {
    let image = null;

    try {
      image = await QRCode.toDataURL(qr.payload, {
        width: 320,
        margin: 1,
        color: { dark: '#17291A', light: '#ffffff' },
      });
    } catch (err) {
      console.error(err);
    }

    setQrState({ transaksi, qr, image, secondsLeft: qr.expires_in });
  }, []);

  const handleRefresh = () => {
    setLoading(true);
    loadSetorData().then((data) => {
      if (showToast) showToast(`Berhasil memuat ${data.length} transaksi setor.`, 'success');
    });
  };

  const updateItem = (index, patch) => {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const tambahItem = () => setItems((prev) => [...prev, { ...ITEM_BARU }]);

  const hapusItem = (index) => {
    setItems((prev) => (prev.length === 1 ? prev : prev.filter((_, i) => i !== index)));
  };

  const resetForm = () => {
    setSelectedUser(null);
    setUserQuery('');
    setUserResults([]);
    setItems([{ ...ITEM_BARU }]);
    setCatatan('');
  };

  const handleCreate = async () => {
    if (!selectedUser) {
      if (showToast) showToast('Pilih member terlebih dahulu.', 'error');
      return;
    }

    const itemsBersih = items
      .filter((item) => item.jenis_sampah_id && Number(item.jumlah) > 0)
      .map((item) => ({
        jenis_sampah_id: Number(item.jenis_sampah_id),
        jumlah: Number(item.jumlah),
      }));

    if (itemsBersih.length === 0) {
      if (showToast) showToast('Isi minimal satu jenis sampah dengan berat lebih dari 0.', 'error');
      return;
    }

    setSubmitting(true);

    try {
      const res = await createAdminSetorApi({
        user_id: selectedUser.id,
        items: itemsBersih,
        catatan: catatan.trim() || undefined,
      });

      await openQr(res.data.transaksi, res.data.qr);
      resetForm();
      loadSetorData();
      window.dispatchEvent(new Event('livora:stats-changed'));

      // QR konfirmasi baru diterbitkan untuk transaksi yang baru dibuat.
      if (showSuccess) {
        showSuccess('QR Diterbitkan', 'Transaksi setor dibuat. Minta member memindai QR untuk konfirmasi.');
      }
    } catch (err) {
      if (showToast) showToast(err.message || 'Gagal membuat transaksi setor.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleShowQr = async (item) => {
    try {
      const res = await reissueSetorQrApi(item.id);
      await openQr(res.data.transaksi, res.data.qr);
      loadSetorData();
    } catch (err) {
      if (showToast) showToast(err.message || 'Gagal menerbitkan QR.', 'error');
    }
  };

  const handleReissue = async () => {
    if (!qrState) return;

    try {
      const res = await reissueSetorQrApi(qrState.transaksi.id);
      await openQr(res.data.transaksi, res.data.qr);
      loadSetorData();
      if (showSuccess) showSuccess('QR Diterbitkan', 'Token lama otomatis tidak berlaku.');
    } catch (err) {
      if (showToast) showToast(err.message || 'Gagal menerbitkan QR baru.', 'error');
    }
  };

  const handleSelesaikan = async (transaksi) => {
    const ok = await confirm({
      title: 'Selesaikan tanpa konfirmasi?',
      message:
        'Koin akan langsung masuk ke saldo koin member tanpa scan QR. Tindakan ini tercatat sebagai penyelesaian oleh admin.',
      confirmText: 'Selesaikan',
    });

    if (!ok) return;

    try {
      await selesaikanSetorApi(transaksi.id);
      setQrState(null);
      loadSetorData();
      window.dispatchEvent(new Event('livora:stats-changed'));
      if (showSuccess) showSuccess('Setoran Selesai', 'Setoran selesai. Koin sudah masuk ke saldo koin member.');
    } catch (err) {
      if (showToast) showToast(err.message || 'Gagal menyelesaikan transaksi.', 'error');
    }
  };

  const handleBatalkan = async (transaksi) => {
    const alasan = await confirm({
      title: 'Batalkan transaksi setor?',
      message: 'Koin tidak akan masuk ke saldo member. Alasan ini tersimpan pada transaksi.',
      withInput: true,
      inputLabel: 'Alasan pembatalan',
      inputPlaceholder: 'Tulis alasan yang jelas untuk member...',
      defaultValue: 'Sampah tidak sesuai kriteria atau kondisi tidak layak daur ulang.',
      confirmText: 'Batalkan Transaksi',
      danger: true,
    });

    if (!alasan) return;

    try {
      await batalkanSetorApi(transaksi.id, alasan.trim());
      if (qrState && qrState.transaksi.id === transaksi.id) setQrState(null);
      loadSetorData();
      if (showSuccess) showSuccess('Verifikasi Selesai', 'Keputusan telah dicatat dan member mendapat pemberitahuan.');
    } catch (err) {
      if (showToast) showToast(err.message || 'Gagal membatalkan transaksi.', 'error');
    }
  };

  const hitungSubtotal = (item) => {
    const jenis = jenisById[String(item.jenis_sampah_id)];
    const jumlah = Number(item.jumlah);

    if (!jenis || !Number.isFinite(jumlah) || jumlah <= 0) return null;

    return Number(jenis.koin_per_satuan) * jumlah;
  };

  const formatRincian = (detail) => {
    const jenis = detail.jenisSampah || detail.jenis_sampah || {};
    const nama = jenis.nama_jenis || jenis.jenis_sampah || 'Sampah';
    const satuan = jenis.satuan || '';

    return `${nama}, ${formatNumber(detail.jumlah)} ${satuan}`.trim();
  };

  const strukSetor = (item) => {
    const rincian = Array.isArray(item.details)
      ? item.details.map((detail) => {
          const jenis = detail.jenisSampah || detail.jenis_sampah || {};
          return [
            `${jenis.nama_jenis || 'Sampah'} ${formatNumber(detail.jumlah)} ${jenis.satuan || ''}`.trim(),
            `${formatCoins(detail.koin_subtotal)} koin`,
          ];
        })
      : [];

    return {
      judul: 'Struk Setor Sampah',
      nomor: item.kode_transaksi,
      baris: [
        ['Tanggal', item.created_at ? new Date(item.created_at).toLocaleString('id-ID') : '-'],
        ['Member', item.user?.name || '-'],
        ...rincian,
        ['Petugas', item.admin?.name || '-'],
        [
          'Konfirmasi',
          item.settlement_method === 'admin' ? 'Oleh petugas' : 'Scan member',
        ],
      ],
      total: ['Total koin', `${formatCoins(item.total_koin)} koin`],
      catatan: item.catatan,
    };
  };

  const handleCetakStruk = (item) => {
    setStrukState(strukSetor(item));
  };

  const handleUnduhPdf = () => {
    if (!strukState) return;
    try {
      unduhStrukPdf(strukState);
    } catch {
      if (showToast) showToast('Gagal membuat PDF. Coba lagi.', 'error');
    }
  };

  const renderAksi = (item) => {
    const status = item.status_mentah;

    if (status === 'menunggu_konfirmasi') {
      return (
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <Button
            size="sm"
            variant="primary"
            onClick={() => handleShowQr(item)}
            leftIcon={<QrCode size={14} />}
          >
            Tampilkan QR
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => handleSelesaikan(item)}
            leftIcon={<CheckCircle2 size={14} />}
          >
            Selesaikan
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => handleBatalkan(item)}
            leftIcon={<XCircle size={14} />}
          >
            Batalkan
          </Button>
        </div>
      );
    }

    if (status === 'pending') {
      return (
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => handleSelesaikan(item)}
            leftIcon={<CheckCircle2 size={14} />}
          >
            Selesaikan
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => handleBatalkan(item)}
            leftIcon={<XCircle size={14} />}
          >
            Batalkan
          </Button>
        </div>
      );
    }

    return (
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
        {status === 'approved' && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => handleCetakStruk(item)}
            leftIcon={<ReceiptText size={14} />}
          >
            Lihat Struk
          </Button>
        )}
        <span style={{ fontSize: '0.8rem', color: '#9AAB9D', alignSelf: 'center' }}>
          {status === 'approved' ? 'Koin sudah masuk saldo' : 'Koin tidak masuk saldo'}
        </span>
      </div>
    );
  };

  const menit = qrState ? Math.floor(qrState.secondsLeft / 60) : 0;
  const detik = qrState ? qrState.secondsLeft % 60 : 0;
  const sudahKedaluwarsa = qrState ? qrState.secondsLeft <= 0 : false;

  // Kolom tabel riwayat transaksi setor.
  const columns = [
    {
      key: 'member',
      label: 'Member / Kode',
      minWidth: '240px',
      render: (item) => (
        <div>
          <div style={{ fontWeight: '700', color: '#17291A' }}>{item.user?.name || 'Member'}</div>
          <div style={{ fontSize: '0.78rem', color: '#76877A' }}>@{item.user?.username}</div>
          <div
            style={{
              fontSize: '0.72rem',
              color: '#9AAB9D',
              fontFamily: 'monospace',
              marginTop: '4px',
            }}
          >
            {item.kode_transaksi}
          </div>
        </div>
      ),
    },
    {
      key: 'rincian',
      label: 'Rincian Sampah',
      minWidth: '200px',
      render: (item) =>
        Array.isArray(item.details) && item.details.length > 0 ? (
          item.details.map((detail) => (
            <div key={detail.id} style={{ marginBottom: '4px' }}>
              <div style={{ fontWeight: '600', color: '#3C4A3E' }}>{formatRincian(detail)}</div>
              <div style={{ fontSize: '0.76rem', color: '#9AAB9D' }}>
                {formatCoins(detail.koin_subtotal)} koin
              </div>
            </div>
          ))
        ) : (
          <span style={{ color: '#9AAB9D' }}>
            {item.jenis_sampah || item.nilai_tukar?.jenis_sampah || '-'}
          </span>
        ),
    },
    {
      key: 'koin',
      label: 'Total Koin',
      numeric: true,
      nowrap: true,
      minWidth: '120px',
      render: (item) => (
        <span style={{ fontWeight: '700', color: '#B26A00' }}>+{formatCoins(item.total_koin)} koin</span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      minWidth: '150px',
      render: (item) => (
        <div>
          <Badge variant={STATUS_VARIANT[item.status_mentah] || 'gray'} size="sm">
            {STATUS_LABEL[item.status_mentah] || item.status}
          </Badge>
          {item.settlement_method && (
            <div style={{ fontSize: '0.72rem', color: '#9AAB9D', marginTop: '4px' }}>
              {item.settlement_method === 'admin' ? 'Oleh admin' : 'Konfirmasi QR'}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'aksi',
      label: 'Aksi',
      align: 'right',
      nowrap: true,
      render: (item) => renderAksi(item),
    },
  ];

  return (
    <div style={{ backgroundColor: '#F3F5F2', minHeight: '85vh', paddingBottom: '80px' }}>
      <AdminPageHeader
        badges={[{ text: 'Verifikasi Transaksi', variant: 'blue' }]}
        title="Verifikasi Setor Sampah"
        subtitle="Petugas menginput jenis dan berat sampah di drop point, lalu member memindai QR untuk mengonfirmasi nominal sebelum koin masuk ke saldo."
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={handleRefresh}
            leftIcon={<RefreshCw size={14} />}
          >
            Segarkan Data
          </Button>
        }
      />

      <div className="container" style={{ marginTop: '28px' }}>
        {/* Form transaksi baru */}
        <div style={{ ...CARD, marginBottom: '24px' }}>
          <div style={{ marginBottom: '18px' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#17291A' }}>
              Buat Transaksi Setor
            </h2>
            <p style={{ fontSize: '0.85rem', color: '#76877A', marginTop: '4px' }}>
              Cari member, masukkan jenis dan berat sampah, lalu setujui untuk menampilkan QR
              konfirmasi.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px' }}>
            {/* Pilih member */}
            <div style={{ flex: '1 1 320px', minWidth: '280px' }}>
              <h3 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#3C4A3E', marginBottom: '10px' }}>
                1. Pilih Member
              </h3>

              {selectedUser ? (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 14px',
                    borderRadius: '12px',
                    backgroundColor: '#F3F5F2',
                    border: '1px solid #CFE3CF',
                  }}
                >
                  <div
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '9999px',
                      backgroundColor: '#2E7D32',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: '800',
                      flexShrink: 0,
                    }}
                  >
                    {selectedUser.name?.charAt(0)?.toUpperCase() || <UserRound size={18} />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: '700', color: '#17291A' }}>{selectedUser.name}</div>
                    <div style={{ fontSize: '0.78rem', color: '#76877A' }}>
                      @{selectedUser.username}
                      {selectedUser.email ? ` · ${selectedUser.email}` : ''}
                    </div>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => setSelectedUser(null)}>
                    Ganti
                  </Button>
                </div>
              ) : (
                <>
                  <Input
                    label="Cari nama, username, atau email"
                    value={userQuery}
                    onChange={(e) => {
                      const value = e.target.value;
                      setUserQuery(value);

                      if (value.trim().length < 2) {
                        setUserResults([]);
                        setUserLoading(false);
                      }
                    }}
                    placeholder="Ketik minimal 2 karakter..."
                    leftIcon={<Search size={16} />}
                  />

                  <div style={{ marginTop: '-6px' }}>
                    {userLoading && (
                      <div style={{ fontSize: '0.82rem', color: '#9AAB9D', padding: '4px 0' }}>
                        Mencari member...
                      </div>
                    )}

                    {!userLoading && userQuery.trim().length >= 2 && userResults.length === 0 && (
                      <div style={{ fontSize: '0.82rem', color: '#9AAB9D', padding: '4px 0' }}>
                        Member tidak ditemukan.
                      </div>
                    )}

                    {userResults.length > 0 && (
                      <div
                        style={{
                          border: '1px solid #E4EAE3',
                          borderRadius: '12px',
                          overflow: 'hidden',
                        }}
                      >
                        {userResults.map((user) => (
                          <button
                            key={user.id}
                            type="button"
                            onClick={() => {
                              setSelectedUser(user);
                              setUserResults([]);
                              setUserQuery('');
                            }}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px',
                              width: '100%',
                              padding: '10px 12px',
                              border: 'none',
                              borderBottom: '1px solid #EFF2EE',
                              backgroundColor: '#ffffff',
                              textAlign: 'left',
                              cursor: 'pointer',
                            }}
                          >
                            <UserRound size={16} color="#2E7D32" />
                            <span style={{ flex: 1 }}>
                              <span style={{ display: 'block', fontWeight: '600', color: '#17291A' }}>
                                {user.name}
                              </span>
                              <span style={{ display: 'block', fontSize: '0.78rem', color: '#76877A' }}>
                                @{user.username}
                              </span>
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              <div style={{ marginTop: '14px' }}>
                <Input
                  label="Catatan (opsional)"
                  type="textarea"
                  rows={2}
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  placeholder="Mis. sampah sudah dipilah di rumah."
                />
              </div>
            </div>

            {/* Item sampah */}
            <div style={{ flex: '1 1 360px', minWidth: '280px' }}>
              <h3 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#3C4A3E', marginBottom: '10px' }}>
                2. Jenis & Berat Sampah
              </h3>

              {items.map((item, index) => {
                const jenis = jenisById[String(item.jenis_sampah_id)];
                const subtotal = hitungSubtotal(item);

                return (
                  <div
                    key={index}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'minmax(0, 1fr) 120px 36px',
                      gap: '10px',
                      alignItems: 'start',
                    }}
                  >
                    <Input
                      type="select"
                      label={index === 0 ? 'Jenis sampah' : undefined}
                      value={item.jenis_sampah_id}
                      onChange={(e) => updateItem(index, { jenis_sampah_id: e.target.value })}
                      options={[
                        { label: 'Pilih jenis...', value: '' },
                        ...jenisList.map((j) => ({
                          label: `${j.nama_jenis} (${j.satuan}), ${formatCoins(j.koin_per_satuan)} koin/${j.satuan}`,
                          value: String(j.id),
                        })),
                      ]}
                    />

                    <Input
                      type="number"
                      label={index === 0 ? `Jumlah${jenis ? ` (${jenis.satuan})` : ''}` : undefined}
                      step="0.01"
                      min="0.01"
                      value={item.jumlah}
                      onChange={(e) => updateItem(index, { jumlah: e.target.value })}
                      placeholder="0"
                      helperText={subtotal !== null ? `${formatCoins(subtotal)} koin` : ''}
                    />

                    <div style={{ marginTop: index === 0 ? '28px' : 0 }}>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => hapusItem(index)}
                        disabled={items.length === 1}
                        aria-label="Hapus baris"
                        title="Hapus baris"
                      >
                        <Trash2 size={15} />
                      </Button>
                    </div>
                  </div>
                );
              })}

              <Button size="sm" variant="secondary" onClick={tambahItem} leftIcon={<Plus size={14} />}>
                Tambah Jenis
              </Button>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  flexWrap: 'wrap',
                  marginTop: '18px',
                  padding: '14px 16px',
                  borderRadius: '12px',
                  backgroundColor: '#FFF2D2',
                  border: '1px solid #F3DEA9',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.78rem', color: '#8A5B00', fontWeight: '600' }}>
                    TOTAL KOIN
                  </div>
                  <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#8A5B00' }}>
                    {formatCoins(totalKoin)} koin
                  </div>
                </div>

                <Button
                  variant="primary"
                  onClick={handleCreate}
                  loading={submitting}
                  disabled={!selectedUser || submitting}
                  leftIcon={<QrCode size={17} />}
                >
                  Setujui & Tampilkan QR
                </Button>
              </div>

              <p style={{ fontSize: '0.78rem', color: '#76877A', marginTop: '10px' }}>
                Koin belum cair saat tombol ini ditekan. Member harus memindai QR dan menekan
                Konfirmasi di aplikasi.
              </p>
            </div>
          </div>
        </div>

        {/* Daftar transaksi */}
        <div style={{ marginBottom: '16px' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#17291A' }}>
            Riwayat Transaksi Setor
          </h3>
          <p style={{ fontSize: '0.85rem', color: '#76877A' }}>
            Menampilkan {setorList.length} transaksi. Menampilkan QR akan menerbitkan token baru
            dan mematikan token sebelumnya.
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            marginBottom: '16px',
          }}
        >
          <div style={{ flex: '1 1 260px', maxWidth: '360px' }}>
            <Input
              label="Cari transaksi"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Kode transaksi atau nama member..."
              leftIcon={<Search size={16} />}
            />
          </div>

          <div style={{ flex: '0 1 220px' }}>
            <Input
              type="select"
              label="Filter status"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              options={STATUS_OPTIONS}
            />
          </div>
        </div>

        <DataTable
          columns={columns}
          rows={setorList}
          keyField="id"
          loading={loading}
          emptyIcon={<Inbox size={40} />}
          emptyTitle="Belum ada transaksi setor"
          emptyMessage="Transaksi setor yang dibuat admin akan tampil di sini."
          maxHeight="560px"
          foot={
            <div
              style={{
                padding: '12px 16px',
                borderTop: '1px solid #EFF2EE',
                fontSize: '0.8rem',
                color: '#76877A',
              }}
            >
              Menampilkan {setorList.length} transaksi.
            </div>
          }
        />
      </div>

      {/* Modal QR */}
      <Modal
        isOpen={Boolean(qrState)}
        onClose={() => setQrState(null)}
        title="QR Konfirmasi Setoran"
        subtitle="Minta member memindai QR ini dari aplikasi Livora."
        maxWidth="480px"
        footer={
          qrState && (
            <>
              <Button variant="ghost" onClick={() => setQrState(null)}>
                Tutup
              </Button>
              <Button variant="secondary" onClick={handleReissue} leftIcon={<RefreshCw size={14} />}>
                Terbitkan QR Baru
              </Button>
              <Button
                variant="coin"
                onClick={() => handleSelesaikan(qrState.transaksi)}
                leftIcon={<CheckCircle2 size={14} />}
              >
                Selesaikan Tanpa Konfirmasi
              </Button>
            </>
          )
        }
      >
        {qrState && (
          <div>
            <div style={{ textAlign: 'center' }}>
              {qrState.image ? (
                <img
                  src={qrState.image}
                  alt="QR konfirmasi setoran"
                  style={{
                    width: '220px',
                    height: '220px',
                    border: '1px solid #E4EAE3',
                    borderRadius: '12px',
                    padding: '8px',
                    backgroundColor: '#ffffff',
                  }}
                />
              ) : (
                <div
                  style={{
                    padding: '16px',
                    borderRadius: '12px',
                    backgroundColor: '#F3F5F2',
                    fontFamily: 'monospace',
                    fontSize: '0.78rem',
                    wordBreak: 'break-all',
                  }}
                >
                  {qrState.qr.payload}
                </div>
              )}

              <div style={{ marginTop: '12px' }}>
                <Badge variant={sudahKedaluwarsa ? 'danger' : 'coin'} size="md">
                  {sudahKedaluwarsa
                    ? 'QR kedaluwarsa'
                    : `Berlaku ${menit}:${String(detik).padStart(2, '0')}`}
                </Badge>
              </div>
            </div>

            <div
              style={{
                marginTop: '18px',
                padding: '14px 16px',
                borderRadius: '12px',
                backgroundColor: '#F3F5F2',
                border: '1px solid #E4EAE3',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: '12px',
                  marginBottom: '6px',
                }}
              >
                <span style={{ color: '#76877A', fontSize: '0.85rem' }}>Kode</span>
                <span style={{ fontFamily: 'monospace', fontSize: '0.85rem', color: '#17291A' }}>
                  {qrState.transaksi.kode_transaksi}
                </span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: '12px',
                  marginBottom: '6px',
                }}
              >
                <span style={{ color: '#76877A', fontSize: '0.85rem' }}>Member</span>
                <span style={{ fontWeight: '600', color: '#17291A' }}>
                  {qrState.transaksi.user?.name || 'Member'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                <span style={{ color: '#76877A', fontSize: '0.85rem' }}>Total koin</span>
                <span style={{ fontWeight: '800', color: '#8A5B00' }}>
                  {formatCoins(qrState.transaksi.total_koin)} koin
                </span>
              </div>
            </div>

            <p style={{ fontSize: '0.8rem', color: '#76877A', marginTop: '12px', lineHeight: 1.5 }}>
              Koin baru cair setelah member menekan Konfirmasi. Jika QR kedaluwarsa, tekan
              Terbitkan QR Baru agar member dapat memindai ulang.
            </p>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={Boolean(strukState)}
        onClose={() => setStrukState(null)}
        title="Struk Setor Sampah"
        subtitle="Periksa rincian, lalu unduh sebagai PDF."
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <Button variant="secondary" onClick={() => setStrukState(null)}>
              Tutup
            </Button>
            <Button variant="primary" onClick={handleUnduhPdf} leftIcon={<Download size={16} />}>
              Cetak PDF
            </Button>
          </div>
        }
      >
        {strukState && (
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
              <div style={{ fontSize: '1.05rem', fontWeight: '700', letterSpacing: '1px' }}>
                LIVORA
              </div>
              <div style={{ fontSize: '0.8rem', color: '#76877A' }}>{strukState.judul}</div>
            </div>

            <div style={{ borderTop: '1px dashed #9AAB9D', margin: '10px 0' }} />

            {strukState.baris.filter(Boolean).map(([label, nilai], i) => (
              <div
                key={`${label}-${i}`}
                style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', marginBottom: '6px' }}
              >
                <span style={{ color: '#76877A' }}>{label}</span>
                <span style={{ textAlign: 'right' }}>{nilai}</span>
              </div>
            ))}

            {strukState.total && (
              <>
                <div style={{ borderTop: '1px dashed #9AAB9D', margin: '10px 0' }} />
                <div
                  style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', fontWeight: '700' }}
                >
                  <span>{strukState.total[0]}</span>
                  <span>{strukState.total[1]}</span>
                </div>
              </>
            )}

            {strukState.catatan && (
              <p style={{ marginTop: '10px', fontSize: '0.78rem', color: '#76877A', lineHeight: 1.5 }}>
                {strukState.catatan}
              </p>
            )}

            <div style={{ borderTop: '1px dashed #9AAB9D', margin: '10px 0' }} />
            <p style={{ textAlign: 'center', fontSize: '0.78rem', color: '#76877A' }}>
              Terima kasih telah menggunakan Livora
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
