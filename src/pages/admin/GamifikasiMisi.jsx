import { useState, useEffect } from 'react';
import { Plus, Edit3, Trash2, RefreshCw, Target } from 'lucide-react';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import DataTable from '../../components/admin/DataTable';
import { formatCoins } from '../../utils/helpers';
import {
  getAdminMisiApi,
  createMisiApi,
  updateMisiApi,
  deleteMisiApi,
} from '../../api/admin';
import { useConfirm } from '../../hooks/useConfirm';
import AdminPageHeader from './AdminPageHeader';

// Cara sistem menghitung progres misi. Nilai ini dikirim ke backend dan
// dipakai MissionController, jadi misi baru tidak lagi kosong.
const SYARAT_OPTIONS = [
  { value: 'login', label: 'Login harian (otomatis selesai)' },
  { value: 'setor', label: 'Jumlah transaksi setor disetujui' },
  { value: 'kuis', label: 'Jumlah kuis lulus' },
  { value: 'tukar_reward', label: 'Jumlah penukaran reward selesai' },
];

const SYARAT_SHORT = {
  login: 'Login harian',
  setor: 'Transaksi setor',
  kuis: 'Kuis lulus',
  tukar_reward: 'Tukar reward',
  manual: 'Manual',
};

/**
 * Gamifikasi: Misi Member (CRUD), /admin/gamifikasi/misi
 * Misi harian/mingguan yang menantang member menyetor atau menyelesaikan target.
 */
export default function GamifikasiMisi({ showToast, showSuccess }) {
  const confirm = useConfirm();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    judul: '',
    deskripsi: '',
    tipe: 'daily',
    syarat: 'setor',
    target_jumlah: '',
    koin_reward: '',
    status_aktif: '1',
  });

  const loadData = () =>
    getAdminMisiApi()
      .then((data) => {
        setItems(data);
        setLoading(false);
        return data;
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
        return [];
      });

  useEffect(() => {
    loadData();
  }, []);

  const handleRefresh = () => {
    setLoading(true);
    loadData().then((data) => {
      if (showToast) showToast(`Berhasil memuat ${data.length} misi.`, 'success');
    });
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setForm({
      judul: '',
      deskripsi: '',
      tipe: 'daily',
      syarat: 'setor',
      target_jumlah: '',
      koin_reward: '',
      status_aktif: '1',
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingId(item.id);
    setForm({
      judul: item.judul,
      deskripsi: item.deskripsi || '',
      tipe: item.tipe,
      syarat: item.syarat || 'setor',
      target_jumlah: String(item.target_jumlah),
      koin_reward: String(item.koin_reward),
      status_aktif: item.status_aktif ? '1' : '0',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      target_jumlah: Number(form.target_jumlah),
      koin_reward: Number(form.koin_reward),
      status_aktif: form.status_aktif === '1',
    };
    try {
      if (editingId) {
        await updateMisiApi(editingId, payload);
        // Aksi mayor: tampilkan pop-up sukses alih-alih toast
        if (showSuccess) showSuccess('Berhasil Diperbarui', 'Misi berhasil diperbarui!');
      } else {
        await createMisiApi(payload);
        if (showSuccess) showSuccess('Berhasil Ditambahkan', 'Misi baru berhasil dibuat!');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      if (showToast) showToast(err.message || 'Gagal menyimpan misi', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (
      await confirm({
        title: 'Hapus misi member?',
        message: 'Progres member yang sudah berjalan tidak ikut terhapus.',
        confirmText: 'Hapus',
        danger: true,
      })
    ) {
      try {
        await deleteMisiApi(id);
        if (showSuccess)
          showSuccess('Berhasil Dihapus', 'Data tertulis kini tidak lagi tersedia di sistem.');
        loadData();
      } catch (err) {
        if (showToast) showToast(err.message || 'Gagal menghapus misi', 'error');
      }
    }
  };

  // Kolom tabel baku: misi, tipe, target, reward, status, dan aksi baris.
  const columns = [
    {
      key: 'judul',
      label: 'Misi',
      minWidth: '280px',
      render: (item) => (
        <div>
          <div style={{ fontWeight: '700', color: '#17291A' }}>{item.judul}</div>
          {item.deskripsi && (
            <div
              style={{
                fontSize: '0.78rem',
                color: '#9AAB9D',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: '360px',
              }}
            >
              {item.deskripsi}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'tipe',
      label: 'Tipe',
      nowrap: true,
      render: (item) => (
        <Badge variant={item.tipe === 'daily' ? 'blue' : 'coin'} size="sm">
          {item.tipe === 'daily' ? 'Harian' : 'Mingguan'}
        </Badge>
      ),
    },
    {
      key: 'syarat',
      label: 'Cara Hitung',
      nowrap: true,
      render: (item) => (
        <span style={{ fontSize: '0.82rem', fontWeight: '600', color: '#3C4A3E' }}>
          {SYARAT_SHORT[item.syarat] || 'Manual'}
        </span>
      ),
    },
    {
      key: 'target_jumlah',
      label: 'Target',
      numeric: true,
      nowrap: true,
      render: (item) => (
        <span style={{ fontWeight: '700', color: '#17291A' }}>{item.target_jumlah}</span>
      ),
    },
    {
      key: 'koin_reward',
      label: 'Koin Reward',
      numeric: true,
      nowrap: true,
      render: (item) => (
        <span style={{ fontWeight: '700', color: '#B26A00' }}>
          +{formatCoins(item.koin_reward)} KOIN
        </span>
      ),
    },
    {
      key: 'status_aktif',
      label: 'Status',
      nowrap: true,
      render: (item) => (
        <Badge variant={item.status_aktif ? 'green' : 'gray'} size="sm">
          {item.status_aktif ? 'Aktif' : 'Nonaktif'}
        </Badge>
      ),
    },
    {
      key: 'aksi',
      label: 'Aksi',
      align: 'right',
      nowrap: true,
      render: (item) => (
        <div style={{ display: 'inline-flex', gap: '8px' }}>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => handleOpenEdit(item)}
            leftIcon={<Edit3 size={14} />}
          >
            Edit
          </Button>
          <Button size="sm" variant="danger" onClick={() => handleDelete(item.id)}>
            <Trash2 size={14} />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div style={{ backgroundColor: '#F7FAF7', minHeight: '85vh', paddingBottom: '80px' }}>
      <AdminPageHeader
        badges={[{ text: 'Gamifikasi', variant: 'blue' }]}
        title="Misi Member"
        subtitle="Tantangan harian/mingguan yang member selesaikan untuk mendapat koin tambahan."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={handleRefresh} leftIcon={<RefreshCw size={14} />}>
              Segarkan
            </Button>
            <Button variant="primary" size="sm" onClick={handleOpenAdd} leftIcon={<Plus size={15} />}>
              Tambah Misi
            </Button>
          </>
        }
      />

      <div className="container" style={{ marginTop: '28px' }}>
        <DataTable
          columns={columns}
          rows={items}
          loading={loading}
          emptyIcon={<Target size={40} />}
          emptyTitle="Belum ada misi member"
          emptyMessage={'Klik "Tambah Misi" untuk membuat tantangan pertama.'}
          onEmptyAction={handleOpenAdd}
          emptyActionLabel="Tambah Misi"
        />
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Misi' : 'Tambah Misi Baru'}
        subtitle="Progres dihitung otomatis sesuai cara hitung dan periode misi"
        maxWidth="520px"
      >
        <form onSubmit={handleSave}>
          <Input
            label="Judul Misi"
            value={form.judul}
            onChange={(e) => setForm({ ...form, judul: e.target.value })}
            placeholder="Contoh: Setor 3 kg plastik minggu ini"
            required
          />
          <Input
            label="Deskripsi"
            type="textarea"
            rows={3}
            value={form.deskripsi}
            onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
            placeholder="Contoh: Serahkan sampah plastik ke drop point Livora"
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Input
              label="Tipe"
              type="select"
              value={form.tipe}
              onChange={(e) => setForm({ ...form, tipe: e.target.value })}
              options={[
                { value: 'daily', label: 'Harian (daily)' },
                { value: 'weekly', label: 'Mingguan (weekly)' },
              ]}
              required
            />
            <Input
              label="Cara Hitung Progress"
              type="select"
              value={form.syarat}
              onChange={(e) => {
                const syarat = e.target.value;
                setForm({
                  ...form,
                  syarat,
                  // Login hanya terjadi sekali sehari, jadi target bawaan 1.
                  ...(syarat === 'login' ? { target_jumlah: '1' } : {}),
                });
              }}
              options={SYARAT_OPTIONS}
              required
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Input
              label="Target Jumlah"
              type="number"
              min="1"
              value={form.target_jumlah}
              onChange={(e) => setForm({ ...form, target_jumlah: e.target.value })}
              placeholder="Contoh: 3"
              required
            />
            <Input
              label="Koin Reward"
              type="number"
              min="0"
              step="0.01"
              value={form.koin_reward}
              onChange={(e) => setForm({ ...form, koin_reward: e.target.value })}
              placeholder="Contoh: 100"
              required
            />
          </div>
          <Input
            label="Status"
            type="select"
            value={form.status_aktif}
            onChange={(e) => setForm({ ...form, status_aktif: e.target.value })}
            options={[
              { value: '1', label: 'Aktif' },
              { value: '0', label: 'Nonaktif' },
            ]}
            required
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" variant="primary">
              {editingId ? 'Simpan Perubahan' : 'Buat Misi'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
