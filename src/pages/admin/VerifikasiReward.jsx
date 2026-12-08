import { useState, useEffect, useCallback } from 'react';
import QRCode from 'qrcode';
import { RefreshCw, QrCode, Search, CheckCircle2, XCircle, Ticket, ReceiptText, PlayCircle, XOctagon, Download } from 'lucide-react';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import { formatCoins, formatDateTime, formatNumber } from '../../utils/helpers';
import {
  getAdminRewardsApi,
  getAdminRewardKuponApi,
  terbitkanRewardQrApi,
  selesaikanRewardApi,
  prosesRewardApi,
  gagalRewardApi,
  batalkanRewardApi,
  getRewardStrukApi,
  getRewardPengaturanApi,
  updateRewardPengaturanApi,
} from '../../api/admin';
import { useConfirm } from '../../hooks/useConfirm';
import { unduhStrukPdf } from '../../utils/struk';
import AdminPageHeader from './AdminPageHeader';
import DataTable from '../../components/admin/DataTable';

const CARD = {
  backgroundColor: '#ffffff',
  borderRadius: '16px',
  border: '1px solid #E4EAE3',
  padding: '20px',
};

const STATUS_VARIANT = {
  pending: 'coin',
  siap_diambil: 'blue',
  diproses: 'blue',
  selesai: 'green',
  ditolak: 'danger',
  kedaluwarsa: 'gray',
  dibatalkan: 'gray',
};

const STATUS_LABEL = {
  pending: 'Menunggu Verifikasi',
  siap_diambil: 'Siap Diambil',
  diproses: 'Sedang Diproses',
  selesai: 'Selesai',
  ditolak: 'Ditolak',
  kedaluwarsa: 'Kedaluwarsa',
  dibatalkan: 'Dibatalkan',
};

const STATUS_OPTIONS = [
  { label: 'Semua status', value: '' },
  { label: 'Menunggu Verifikasi', value: 'pending' },
  { label: 'Siap diambil', value: 'siap_diambil' },
  { label: 'Sedang Diproses', value: 'diproses' },
  { label: 'Selesai', value: 'selesai' },
  { label: 'Kedaluwarsa', value: 'kedaluwarsa' },
  { label: 'Dibatalkan', value: 'dibatalkan' },
];

const TIPE_LABEL = {
  barang: 'Hadiah Fisik',
  voucher: 'Voucher Digital',
  saldo_digital: 'Saldo Digital',
};

/**
 * Nomor e-wallet disamarkan di CMS (P0 audit): 4 digit depan + 4 digit
 * belakang. Nomor lengkap hanya tampil di struk.
 */
function samarkanNomor(nomor) {
  const bersih = String(nomor ?? '');

  if (bersih.length === 0) return '';
  if (bersih.length <= 8) return `${'•'.repeat(Math.max(2, bersih.length - 2))}${bersih.slice(-2)}`;

  return `${bersih.slice(0, 4)}${'•'.repeat(Math.max(4, bersih.length - 8))}${bersih.slice(-4)}`;
}

/**
 * Verifikasi Tukar Reward, /admin/verifikasi/reward
 *
 * Alur reward fisik (kupon + QR Pengambilan Hadiah):
 * 1. Member tukar reward dari rumah -> koin DITAHAN (belum dipotong) dan
 *    kupon LV-XXXX-XXXX diterbitkan dengan masa berlaku (default 3 hari).
 * 2. Member datang ke lokasi Livora; admin memasukkan kode kupon di sini.
 * 3. Admin menampilkan QR Pengambilan Hadiah; member memindai lalu menekan Konfirmasi.
 * 4. Koin resmi dipotong, status selesai, barang diserahkan.
 *
 * Kupon yang lewat masa berlaku otomatis kedaluwarsa saat dibaca (lazy expiry):
 * koin hold dilepas dan stok dikembalikan tanpa perlu cron.
 */
export default function VerifikasiReward({ showToast, showSuccess }) {
  const confirm = useConfirm();

  const [rewardList, setRewardList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  // Pengaturan masa berlaku kupon (hari).
  const [settingsDays, setSettingsDays] = useState('3');
  const [savingSettings, setSavingSettings] = useState(false);

  // Pencarian kupon.
  const [kuponQuery, setKuponQuery] = useState('');
  const [kuponResult, setKuponResult] = useState(null);
  const [kuponError, setKuponError] = useState('');
  const [kuponLoading, setKuponLoading] = useState(false);

  // { permintaan, qr, image, secondsLeft }
  const [qrState, setQrState] = useState(null);
  // Id permintaan yang sedang dikirim ke server. Tombol aksi dinonaktifkan
  // supaya klik ganda tidak memproses pencairan dua kali.
  const [aksiId, setAksiId] = useState(null);

  // Struk pencairan (data dari endpoint struk).
  const [strukState, setStrukState] = useState(null);
  const [strukLoading, setStrukLoading] = useState(false);

  const loadRewardData = useCallback(() => {
    return getAdminRewardsApi({ status: filterStatus, search })
      .then((data) => {
        setRewardList(data);
        return data;
      })
      .catch((err) => {
        console.error(err);
        return [];
      })
      .finally(() => setLoading(false));
  }, [filterStatus, search]);

  useEffect(() => {
    loadRewardData();
  }, [loadRewardData]);

  // Debounce pencarian tabel agar tidak memanggil API tiap ketukan.
  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    getRewardPengaturanApi()
      .then((data) => setSettingsDays(String(data.masa_berlaku_hari)))
      .catch((err) => console.error(err));
  }, []);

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
    if (!qrState?.permintaan?.id) return undefined;
    const idPermintaan = qrState.permintaan.id;
    let aktif = true;
    let selesai = false;
    const cekStatus = async () => {
      if (selesai) return;
      try {
        // Ambil data tanpa menyentuh state tabel: tabel hanya diperbarui
        // saat status permintaan ini berubah, supaya admin tidak terganggu.
        const data = await getAdminRewardsApi({ status: filterStatus, search });
        const terbaru = data.find((item) => item.id === idPermintaan);
        if (!aktif || !terbaru) return;
        if (['selesai', 'dibatalkan', 'gagal', 'kedaluwarsa'].includes(terbaru.status_mentah)) {
          selesai = true;
          setRewardList(data);
          setQrState(null);
          if (showSuccess && terbaru.status_mentah === 'selesai') {
            showSuccess('Reward Selesai', 'Scan member berhasil. Status reward sudah diperbarui.');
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
  }, [qrState?.permintaan?.id, filterStatus, search, showSuccess]);

  const openQr = useCallback(async (permintaan, qr) => {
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

    setQrState({ permintaan, qr, image, secondsLeft: qr.expires_in });
  }, []);

  const handleRefresh = () => {
    setLoading(true);
    loadRewardData().then((data) => {
      if (showToast) showToast(`Berhasil memuat ${data.length} permintaan reward.`, 'success');
    });
  };

  const handleSimpanPengaturan = async () => {
    const hari = Number(settingsDays);

    if (!Number.isInteger(hari) || hari < 1 || hari > 30) {
      if (showToast) showToast('Masa berlaku kupon harus bilangan bulat 1 sampai 30 hari.', 'error');
      return;
    }

    setSavingSettings(true);

    try {
      const res = await updateRewardPengaturanApi(hari);
      if (showToast) showToast(res.message || 'Pengaturan disimpan.', 'success');
    } catch (err) {
      if (showToast) showToast(err.message || 'Gagal menyimpan pengaturan.', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleCariKupon = async () => {
    const kode = kuponQuery.trim().toUpperCase();

    if (!kode) {
      if (showToast) showToast('Masukkan kode kupon terlebih dahulu.', 'error');
      return;
    }

    setKuponLoading(true);
    setKuponError('');
    setKuponResult(null);

    try {
      const data = await getAdminRewardKuponApi(kode);
      setKuponResult(data);
    } catch (err) {
      setKuponError(err.status === 404 ? `Kupon ${kode} tidak ditemukan.` : err.message || 'Gagal mencari kupon.');
    } finally {
      setKuponLoading(false);
    }
  };

  const handleTerbitkanQr = async (permintaan) => {
    if (aksiId) return;
    setAksiId(permintaan.id);

    try {
      const res = await terbitkanRewardQrApi(permintaan.id);
      await openQr(res.permintaan, res.qr);

      if (kuponResult && kuponResult.id === permintaan.id) {
        setKuponResult(res.permintaan);
      }

      loadRewardData();
    } catch (err) {
      if (showToast) showToast(err.message || 'Gagal menerbitkan QR Pengambilan Hadiah.', 'error');
    } finally {
      setAksiId(null);
    }
  };

  const handleReissue = async () => {
    if (!qrState || aksiId) return;
    setAksiId(qrState.permintaan.id);

    try {
      const res = await terbitkanRewardQrApi(qrState.permintaan.id);
      await openQr(res.permintaan, res.qr);

      if (kuponResult && kuponResult.id === res.permintaan.id) {
        setKuponResult(res.permintaan);
      }

      loadRewardData();
      if (showSuccess) showSuccess('QR Diterbitkan', 'Token lama otomatis tidak berlaku.');
    } catch (err) {
      if (showToast) showToast(err.message || 'Gagal menerbitkan QR baru.', 'error');
    } finally {
      setAksiId(null);
    }
  };

  const handleSelesaikan = async (permintaan) => {
    const ok = await confirm({
      title: 'Tandai pencairan selesai?',
      message:
        'Struk pencairan berhasil akan diterbitkan untuk member. Koin sudah dipotong saat klaim, tidak ada pemotongan tambahan.',
      confirmText: 'Tandai Selesai',
    });

    if (!ok || aksiId) return;
    setAksiId(permintaan.id);

    try {
      await selesaikanRewardApi(permintaan.id);
      setQrState(null);
      loadRewardData();
      window.dispatchEvent(new Event('livora:stats-changed'));
      if (showSuccess) showSuccess('Pencairan Selesai', 'Pencairan ditandai selesai. Struk tersedia di riwayat member.');
    } catch (err) {
      if (showToast) showToast(err.message || 'Gagal menyelesaikan pencairan.', 'error');
    } finally {
      setAksiId(null);
    }
  };

  const handleProses = async (permintaan) => {
    const ok = await confirm({
      title: 'Proses pencairan digital?',
      message:
        'Status berubah menjadi Sedang Diproses. Setelah ini tandai Selesai (berhasil) atau Gagal (koin dikembalikan otomatis).',
      confirmText: 'Proses Pencairan',
    });

    if (!ok || aksiId) return;
    setAksiId(permintaan.id);

    try {
      await prosesRewardApi(permintaan.id);
      loadRewardData();
      window.dispatchEvent(new Event('livora:stats-changed'));
      if (showSuccess) showSuccess('Pencairan Diproses', 'Pencairan digital sedang diproses lewat Xendit.');
    } catch (err) {
      if (showToast) showToast(err.message || 'Gagal memproses pencairan.', 'error');
    } finally {
      setAksiId(null);
    }
  };

  const handleGagal = async (permintaan) => {
    const alasan = await confirm({
      title: 'Tandai pencairan gagal?',
      message: 'Koin member akan dikembalikan otomatis dan stok reward dikembalikan.',
      withInput: true,
      inputLabel: 'Alasan kegagalan',
      inputPlaceholder: 'Mis. nomor e-wallet tidak terdaftar...',
      defaultValue: 'Nomor e-wallet tidak terdaftar.',
      confirmText: 'Tandai Gagal & Kembalikan Koin',
      danger: true,
    });

    if (!alasan || aksiId) return;
    setAksiId(permintaan.id);

    try {
      await gagalRewardApi(permintaan.id, alasan.trim());
      loadRewardData();
      window.dispatchEvent(new Event('livora:stats-changed'));
      if (showSuccess) showSuccess('Status Pencairan Diperbarui', 'Koin member telah dikembalikan.');
    } catch (err) {
      if (showToast) showToast(err.message || 'Gagal menandai pencairan gagal.', 'error');
    } finally {
      setAksiId(null);
    }
  };

  const handleLihatStruk = async (permintaan) => {
    setStrukLoading(true);
    setStrukState(null);

    try {
      const data = await getRewardStrukApi(permintaan.id);
      setStrukState(data);
    } catch (err) {
      if (showToast) showToast(err.message || 'Gagal memuat struk.', 'error');
      setStrukState(null);
    } finally {
      setStrukLoading(false);
    }
  };

  const strukReward = () => {
    if (!strukState) return null;
    return {
      judul: strukState.judul || 'Struk Reward',
      nomor: strukState.nomor_struk,
      baris: [
        ['Tanggal', formatDateTime(strukState.tanggal)],
        ['Member', strukState.member?.nama || '-'],
        ['Reward', strukState.reward?.nama || '-'],
        strukState.reward?.nilai_rupiah
          ? ['Nilai', `Rp ${formatNumber(strukState.reward.nilai_rupiah)}`]
          : null,
        strukState.nomor_tujuan ? ['E-Wallet', strukState.nomor_tujuan] : null,
        ['Metode', strukState.metode],
        ['Kode', strukState.kode_klaim],
      ].filter(Boolean),
      total: ['Total koin', `${formatCoins(strukState.koin)} koin`],
      catatan: strukState.catatan,
    };
  };

  const cetakStruk = () => {
    const data = strukReward();
    if (!data) return;
    try {
      unduhStrukPdf(data);
    } catch {
      if (showToast) showToast('Gagal membuat PDF. Coba lagi.', 'error');
    }
  };

  const handleBatalkan = async (permintaan) => {
    const fisikBaru = Number(permintaan.koin_ditahan) > 0;

    const alasan = await confirm({
      title: 'Batalkan kupon reward?',
      message: fisikBaru
        ? 'Koin yang ditahan akan dilepas (saldo member tidak berubah) dan stok reward dikembalikan.'
        : 'Koin yang sudah dipotong akan dikembalikan ke saldo koin member dan stok dikembalikan.',
      withInput: true,
      inputLabel: 'Alasan pembatalan',
      inputPlaceholder: 'Tulis alasan yang jelas untuk member...',
      defaultValue: 'Reward tidak dapat disiapkan saat ini.',
      confirmText: 'Batalkan Kupon',
      danger: true,
    });

    if (!alasan || aksiId) return;
    setAksiId(permintaan.id);

    try {
      const res = await batalkanRewardApi(permintaan.id, alasan.trim());

      if (qrState && qrState.permintaan.id === permintaan.id) setQrState(null);
      if (kuponResult && kuponResult.id === permintaan.id) setKuponResult(res.data);

      loadRewardData();
      window.dispatchEvent(new Event('livora:stats-changed'));
      if (showSuccess) showSuccess('Verifikasi Selesai', 'Keputusan telah dicatat dan member mendapat pemberitahuan.');
    } catch (err) {
      if (showToast) showToast(err.message || 'Gagal membatalkan kupon.', 'error');
    } finally {
      setAksiId(null);
    }
  };

  const isFisikAktif = (item) =>
    item.reward?.tipe === 'barang' &&
    Number(item.koin_ditahan) > 0 &&
    ['pending', 'siap_diambil'].includes(item.status_mentah);

  const isLegacyFisik = (item) =>
    item.reward?.tipe === 'barang' &&
    Number(item.koin_ditahan) === 0 &&
    item.status_mentah === 'pending';

  const renderAksi = (item) => {
    if (isFisikAktif(item)) {
      return (
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <Button
            size="sm"
            variant="primary"
            onClick={() => handleTerbitkanQr(item)}
            disabled={aksiId === item.id}
            leftIcon={<QrCode size={14} />}
          >
            QR Pengambilan Hadiah
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => handleBatalkan(item)}
            disabled={aksiId === item.id}
            leftIcon={<XCircle size={14} />}
          >
            Batalkan
          </Button>
        </div>
      );
    }

    // Pencairan saldo digital sepenuhnya diurus sistem lewat Xendit.
    // Admin tidak memproses atau menandai selesai secara manual.
    if (item.reward?.tipe === 'saldo_digital' && item.status_mentah !== 'selesai') {
      const gagal = ['kedaluwarsa', 'dibatalkan', 'ditolak', 'gagal'].includes(item.status_mentah);
      return (
        <span style={{ fontSize: '0.8rem', color: gagal ? '#9AAB9D' : '#2E7D32', fontWeight: 600 }}>
          {gagal ? 'Tidak bisa diproses' : 'Diproses otomatis lewat Xendit'}
        </span>
      );
    }

    if (item.status_mentah === 'pending' && (isLegacyFisik(item) || item.reward?.tipe === 'voucher')) {
      return (
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => handleSelesaikan(item)}
            disabled={aksiId === item.id}
            leftIcon={<CheckCircle2 size={14} />}
          >
            Tandai Selesai
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => handleBatalkan(item)}
            disabled={aksiId === item.id}
            leftIcon={<XCircle size={14} />}
          >
            Batalkan
          </Button>
        </div>
      );
    }

    if (item.status_mentah === 'pending') {
      return (
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <Button
            size="sm"
            variant="primary"
            onClick={() => handleProses(item)}
            disabled={aksiId === item.id}
            leftIcon={<PlayCircle size={14} />}
          >
            Proses Pencairan
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => handleBatalkan(item)}
            disabled={aksiId === item.id}
            leftIcon={<XCircle size={14} />}
          >
            Batalkan
          </Button>
        </div>
      );
    }

    if (item.status_mentah === 'diproses') {
      return (
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => handleSelesaikan(item)}
            disabled={aksiId === item.id}
            leftIcon={<CheckCircle2 size={14} />}
          >
            Tandai Selesai
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => handleGagal(item)}
            disabled={aksiId === item.id}
            leftIcon={<XOctagon size={14} />}
          >
            Tandai Gagal & Kembalikan Koin
          </Button>
        </div>
      );
    }

    if (item.status_mentah === 'selesai') {
      return (
        <Button
          size="sm"
          variant="secondary"
          onClick={() => handleLihatStruk(item)}
          leftIcon={<ReceiptText size={14} />}
        >
          Struk
        </Button>
      );
    }

    return (
      <span style={{ fontSize: '0.8rem', color: '#9AAB9D' }}>
        {['kedaluwarsa', 'dibatalkan', 'ditolak', 'gagal'].includes(item.status_mentah)
          ? 'Tidak bisa diproses'
          : 'Reward diserahkan'}
      </span>
    );
  };

  const renderKuponCard = () => {
    if (kuponLoading) {
      return (
        <div style={{ fontSize: '0.85rem', color: '#9AAB9D', padding: '8px 0' }}>Mencari kupon...</div>
      );
    }

    if (kuponError) {
      return (
        <div
          style={{
            padding: '12px 14px',
            borderRadius: '12px',
            backgroundColor: '#fef2f2',
            border: '1px solid #F3D3CE',
            color: '#A93226',
            fontSize: '0.85rem',
          }}
        >
          {kuponError}
        </div>
      );
    }

    if (!kuponResult) return null;

    const item = kuponResult;

    return (
      <div
        style={{
          marginTop: '14px',
          padding: '16px',
          borderRadius: '12px',
          backgroundColor: '#F3F5F2',
          border: '1px solid #E4EAE3',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontFamily: 'monospace', fontSize: '1.05rem', fontWeight: '800', color: '#17291A' }}>
              {item.kode_klaim}
            </div>
            <div style={{ fontSize: '0.82rem', color: '#76877A', marginTop: '2px' }}>
              {item.user?.name || 'Member'} · @{item.user?.username}
            </div>
          </div>
          <Badge variant={STATUS_VARIANT[item.status_mentah] || 'gray'} size="md">
            {STATUS_LABEL[item.status_mentah] || item.status}
          </Badge>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: '10px',
            marginTop: '14px',
          }}
        >
          <div>
            <div style={{ fontSize: '0.72rem', color: '#9AAB9D', fontWeight: '600' }}>REWARD</div>
            <div style={{ fontSize: '0.88rem', fontWeight: '600', color: '#3C4A3E' }}>
              {item.reward?.nama_reward || '-'}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: '#9AAB9D', fontWeight: '600' }}>TIPE</div>
            <div style={{ fontSize: '0.88rem', fontWeight: '600', color: '#3C4A3E' }}>
              {TIPE_LABEL[item.reward?.tipe] || item.reward?.tipe || '-'}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: '#9AAB9D', fontWeight: '600' }}>KOIN</div>
            <div style={{ fontSize: '0.88rem', fontWeight: '700', color: '#8A5B00' }}>
              {formatCoins(item.koin_ditukar)} koin
              {Number(item.koin_ditahan) > 0 ? ' (ditahan)' : ''}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: '#9AAB9D', fontWeight: '600' }}>BERLAKU SAMPAI</div>
            <div style={{ fontSize: '0.88rem', fontWeight: '600', color: '#3C4A3E' }}>
              {item.expires_at ? formatDateTime(item.expires_at) : 'Tanpa batas (data lama)'}
            </div>
          </div>
        </div>

        {item.nomor_tujuan_digital && (
          <div style={{ marginTop: '12px', fontSize: '0.82rem', color: '#3C4A3E' }}>
            <span style={{ color: '#9AAB9D', fontWeight: '600' }}>NO. E-WALLET: </span>
            <span style={{ fontFamily: 'monospace' }}>{samarkanNomor(item.nomor_tujuan_digital)}</span>
          </div>
        )}

        {isFisikAktif(item) && (
          <div style={{ display: 'flex', gap: '8px', marginTop: '16px', flexWrap: 'wrap' }}>
            <Button variant="primary" onClick={() => handleTerbitkanQr(item)} leftIcon={<QrCode size={15} />}>
              Terbitkan QR Pengambilan Hadiah
            </Button>
            <Button variant="danger" onClick={() => handleBatalkan(item)} leftIcon={<XCircle size={15} />}>
              Batalkan
            </Button>
          </div>
        )}

        {!isFisikAktif(item) && item.reward?.tipe === 'saldo_digital' && item.status_mentah !== 'selesai' && (
          <div
            style={{
              marginTop: '16px',
              padding: '10px 14px',
              borderRadius: '12px',
              backgroundColor: '#EDF6EE',
              border: '1px solid #CFE7D3',
              color: '#2E7D32',
              fontSize: '0.82rem',
              fontWeight: '600',
            }}
          >
            Pencairan diproses otomatis lewat Xendit. Status dan notifikasi diperbarui sistem.
          </div>
        )}

        {!isFisikAktif(item) && item.reward?.tipe !== 'saldo_digital' && item.status_mentah === 'pending' && (
          <div style={{ display: 'flex', gap: '8px', marginTop: '16px', flexWrap: 'wrap' }}>
            {isLegacyFisik(item) || item.reward?.tipe === 'voucher' ? (
              <Button variant="secondary" onClick={() => handleSelesaikan(item)} leftIcon={<CheckCircle2 size={15} />}>
                Tandai Selesai
              </Button>
            ) : (
              <Button variant="primary" onClick={() => handleProses(item)} leftIcon={<PlayCircle size={15} />}>
                Proses Pencairan
              </Button>
            )}
            <Button variant="danger" onClick={() => handleBatalkan(item)} leftIcon={<XCircle size={15} />}>
              Batalkan
            </Button>
          </div>
        )}

        {item.reward?.tipe !== 'saldo_digital' && item.status_mentah === 'diproses' && (
          <div style={{ display: 'flex', gap: '8px', marginTop: '16px', flexWrap: 'wrap' }}>
            <Button variant="secondary" onClick={() => handleSelesaikan(item)} leftIcon={<CheckCircle2 size={15} />}>
              Tandai Selesai
            </Button>
            <Button variant="danger" onClick={() => handleGagal(item)} leftIcon={<XOctagon size={15} />}>
              Tandai Gagal & Kembalikan Koin
            </Button>
          </div>
        )}

        {item.status_mentah === 'selesai' && (
          <div style={{ marginTop: '16px' }}>
            <Button variant="secondary" onClick={() => handleLihatStruk(item)} leftIcon={<ReceiptText size={15} />}>
              Lihat Struk
            </Button>
          </div>
        )}

        {item.catatan_admin && (
          <p style={{ fontSize: '0.78rem', color: '#76877A', marginTop: '12px' }}>
            Catatan: {item.catatan_admin}
          </p>
        )}
      </div>
    );
  };

  const menit = qrState ? Math.floor(qrState.secondsLeft / 60) : 0;
  const detik = qrState ? qrState.secondsLeft % 60 : 0;
  const sudahKedaluwarsa = qrState ? qrState.secondsLeft <= 0 : false;

  // Kolom tabel riwayat penukaran reward.
  const columns = [
    {
      key: 'member',
      label: 'Member / Kupon',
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
            {item.kode_klaim}
          </div>
        </div>
      ),
    },
    {
      key: 'reward',
      label: 'Reward',
      minWidth: '180px',
      render: (item) => (
        <div>
          <div style={{ fontWeight: '600', color: '#3C4A3E' }}>{item.reward?.nama_reward || '-'}</div>
          <div style={{ fontSize: '0.76rem', color: '#9AAB9D' }}>
            {TIPE_LABEL[item.reward?.tipe] || item.reward?.tipe || '-'}
          </div>
          {item.nomor_tujuan_digital && (
            <div style={{ fontSize: '0.72rem', color: '#76877A', fontFamily: 'monospace', marginTop: '2px' }}>
              {samarkanNomor(item.nomor_tujuan_digital)}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'koin',
      label: 'Koin',
      numeric: true,
      nowrap: true,
      minWidth: '110px',
      render: (item) => (
        <div style={{ fontWeight: '700', color: '#B26A00' }}>
          {formatCoins(item.koin_ditukar)} koin
          {Number(item.koin_ditahan) > 0 && (
            <div style={{ fontSize: '0.72rem', color: '#9AAB9D', fontWeight: '500' }}>ditahan</div>
          )}
        </div>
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
          {item.expires_at && ['pending', 'siap_diambil'].includes(item.status_mentah) && (
            <div style={{ fontSize: '0.72rem', color: '#9AAB9D', marginTop: '4px' }}>
              Berlaku s.d. {formatDateTime(item.expires_at)}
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
        title="Verifikasi Tukar Reward"
        subtitle="Member menukar reward dari rumah (koin ditahan), lalu menunjukkan kode kupon di lokasi Livora. Admin menerbitkan QR Pengambilan Hadiah dan member mengonfirmasi lewat aplikasi."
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
        {/* Pengaturan masa berlaku kupon */}
        <div style={{ ...CARD, marginBottom: '24px' }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: '800', color: '#17291A' }}>
            Pengaturan Kupon
          </h2>
          <p style={{ fontSize: '0.82rem', color: '#76877A', marginTop: '4px' }}>
            Masa berlaku kupon reward fisik sejak diterbitkan. Kupon yang sudah terbit tidak ikut
            berubah; kupon kedaluwarsa otomatis mengembalikan koin dan stok.
          </p>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', flexWrap: 'wrap', marginTop: '14px' }}>
            <div style={{ flex: '0 1 200px' }}>
              <Input
                type="number"
                label="Masa berlaku kupon (hari)"
                containerStyle={{ marginBottom: 0 }}
                min="1"
                max="30"
                step="1"
                value={settingsDays}
                onChange={(e) => setSettingsDays(e.target.value)}
              />
            </div>
            <Button
              variant="primary"
              onClick={handleSimpanPengaturan}
              loading={savingSettings}
              disabled={savingSettings}
            >
              Simpan Pengaturan
            </Button>
          </div>
        </div>

        {/* Pencarian kupon */}
        <div style={{ ...CARD, marginBottom: '24px' }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: '800', color: '#17291A' }}>
            Validasi Kupon di Titik Pengambilan
          </h2>
          <p style={{ fontSize: '0.82rem', color: '#76877A', marginTop: '4px' }}>
            Minta member menyebutkan kode kuponnya (mis. LV-ABCD-2345), lalu terbitkan QR Pengambilan Hadiah
            untuk dipindai member.
          </p>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', flexWrap: 'wrap', marginTop: '14px' }}>
            <div style={{ flex: '1 1 260px', maxWidth: '380px' }}>
              <Input
                label="Kode kupon"
                containerStyle={{ marginBottom: 0 }}
                value={kuponQuery}
                onChange={(e) => setKuponQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCariKupon();
                }}
                placeholder="LV-XXXX-XXXX"
                leftIcon={<Search size={16} />}
              />
            </div>
            <Button
              variant="primary"
              onClick={handleCariKupon}
              loading={kuponLoading}
              disabled={kuponLoading}
              leftIcon={<Ticket size={16} />}
            >
              Cari Kupon
            </Button>
          </div>

          {renderKuponCard()}
        </div>

        {/* Daftar permintaan reward */}
        <div style={{ marginBottom: '16px' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#17291A' }}>
            Riwayat Penukaran Reward
          </h3>
          <p style={{ fontSize: '0.85rem', color: '#76877A' }}>
            Menampilkan {rewardList.length} permintaan. Reward fisik memakai QR Pengambilan Hadiah; reward
            digital diproses tanpa QR.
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
              label="Cari permintaan"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Kode kupon atau nama member..."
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
          rows={rewardList}
          keyField="id"
          loading={loading}
          emptyIcon={<Ticket size={40} />}
          emptyTitle="Belum ada permintaan tukar reward"
          emptyMessage="Permintaan tukar reward dari member akan tampil di sini."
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
              Menampilkan {rewardList.length} permintaan.
            </div>
          }
        />
      </div>

      {/* Modal QR Pengambilan Hadiah */}
      <Modal
        isOpen={Boolean(qrState)}
        onClose={() => setQrState(null)}
        title="QR Pengambilan Hadiah"
        subtitle="Minta member memindai QR ini lalu menekan Konfirmasi di aplikasi."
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
                  alt="QR Pengambilan Hadiah reward"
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
                <span style={{ color: '#76877A', fontSize: '0.85rem' }}>Kupon</span>
                <span style={{ fontFamily: 'monospace', fontSize: '0.85rem', color: '#17291A' }}>
                  {qrState.permintaan.kode_klaim}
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
                  {qrState.permintaan.user?.name || 'Member'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                <span style={{ color: '#76877A', fontSize: '0.85rem' }}>Koin ditahan</span>
                <span style={{ fontWeight: '800', color: '#8A5B00' }}>
                  {formatCoins(qrState.permintaan.koin_ditukar)} koin
                </span>
              </div>
            </div>

            <p style={{ fontSize: '0.8rem', color: '#76877A', marginTop: '12px', lineHeight: 1.5 }}>
              Koin baru resmi dipotong setelah member menekan Konfirmasi. Jika QR kedaluwarsa,
              tekan Terbitkan QR Baru agar member dapat memindai ulang.
            </p>
          </div>
        )}
      </Modal>

      {/* Modal struk pencairan/pengambilan */}
      <Modal
        isOpen={strukLoading || Boolean(strukState)}
        onClose={() => setStrukState(null)}
        title={strukState?.judul || 'Struk Reward'}
        subtitle="Pratinjau struk yang bisa diunduh member dari riwayat aplikasi."
        maxWidth="440px"
          footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <Button variant="secondary" onClick={() => setStrukState(null)}>
              Tutup
            </Button>
            <Button variant="primary" onClick={cetakStruk} leftIcon={<Download size={16} />}>
              Cetak PDF
            </Button>
          </div>
        }
      >
        {strukLoading && (
          <div style={{ textAlign: 'center', padding: '24px 0', color: '#76877A' }}>
            Memuat struk...
          </div>
        )}

        {strukState && (
          <div>
            <div
              style={{
                padding: '16px',
                borderRadius: '12px',
                backgroundColor: '#F3F5F2',
                border: '1px solid #E4EAE3',
              }}
            >
              <div style={{ textAlign: 'center', marginBottom: '14px' }}>
                <div style={{ fontFamily: 'monospace', fontWeight: '800', color: '#17291A' }}>
                  {strukState.nomor_struk}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#76877A' }}>
                  {formatDateTime(strukState.tanggal)}
                </div>
              </div>

              {[
                ['Member', strukState.member?.nama || '-'],
                ['Reward', strukState.reward?.nama || '-'],
                ['Koin', `${formatCoins(strukState.koin)} koin`],
                ...(strukState.reward?.nilai_rupiah
                  ? [['Nilai', `Rp ${formatNumber(strukState.reward.nilai_rupiah)}`]]
                  : []),
                ...(strukState.nomor_tujuan
                  ? [['No. E-Wallet', strukState.nomor_tujuan]]
                  : []),
                ['Metode', strukState.metode],
                ['Kode Kupon', strukState.kode_klaim],
              ].map(([label, nilai]) => (
                <div
                  key={label}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: '12px',
                    marginBottom: '6px',
                    fontSize: '0.85rem',
                  }}
                >
                  <span style={{ color: '#76877A' }}>{label}</span>
                  <span
                    style={{
                      fontWeight: 600,
                      color: '#17291A',
                      textAlign: 'right',
                      fontFamily: label === 'No. E-Wallet' || label === 'Kode Kupon' ? 'monospace' : undefined,
                    }}
                  >
                    {nilai}
                  </span>
                </div>
              ))}

              {strukState.catatan && (
                <p style={{ fontSize: '0.78rem', color: '#76877A', marginTop: '10px', lineHeight: 1.5 }}>
                  {strukState.catatan}
                </p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
