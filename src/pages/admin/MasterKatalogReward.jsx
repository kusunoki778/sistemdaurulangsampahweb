import { useState, useEffect } from 'react';
import { Plus, Edit3, Trash2, RefreshCw, Gift } from 'lucide-react';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import ImageField from '../../components/common/ImageField';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import DataTable from '../../components/admin/DataTable';
import { formatCoins } from '../../utils/helpers';
import {
  getAdminKatalogRewardApi,
  createKatalogRewardApi,
  updateKatalogRewardApi,
  deleteKatalogRewardApi,
} from '../../api/admin';
import { useConfirm } from '../../hooks/useConfirm';
import AdminPageHeader from './AdminPageHeader';

const TIPE_LABEL = { barang: 'Barang', voucher: 'Voucher', saldo_digital: 'Saldo Digital' };
const TIPE_VARIANT = { barang: 'blue', voucher: 'green', saldo_digital: 'coin' };

/**
 * Master Data: Katalog Reward (CRUD), /admin/master/reward
 * Item hadiah yang ditukar member dengan koin lewat Aplikasi Mobile Livora.
 */
export default function MasterKatalogReward({ showToast, showSuccess }) {
  const confirm = useConfirm();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    nama_reward: '',
    tipe: 'barang',
    koin_dibutuhkan: '',
    nilai_rupiah: '',
    stok: '',
    deskripsi: '',
    status_aktif: '1',
    gambar: '',
  });
  const [gambarFile, setGambarFile] = useState(null);

  const loadData = () =>
    getAdminKatalogRewardApi()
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
      if (showToast) showToast(`Berhasil memuat ${data.length} reward.`, 'success');
    });
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setForm({
      nama_reward: '',
      tipe: 'barang',
      koin_dibutuhkan: '',
      nilai_rupiah: '',
      stok: '',
      deskripsi: '',
      status_aktif: '1',
      gambar: '',
    });
    setGambarFile(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingId(item.id);
    setForm({
      nama_reward: item.nama_reward,
      tipe: item.tipe,
      koin_dibutuhkan: String(item.koin_dibutuhkan),
      nilai_rupiah: item.nilai_rupiah != null ? String(item.nilai_rupiah) : '',
      stok: String(item.stok),
      deskripsi: item.deskripsi || '',
      status_aktif: item.status_aktif ? '1' : '0',
      gambar: item.gambar || '',
    });
    setGambarFile(null);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      koin_dibutuhkan: Number(form.koin_dibutuhkan),
      nilai_rupiah:
        form.tipe === 'saldo_digital' && form.nilai_rupiah !== '' ? Number(form.nilai_rupiah) : null,
      stok: Number(form.stok),
      status_aktif: form.status_aktif === '1',
    };
    if (gambarFile) payload.gambar_file = gambarFile;
    try {
      if (editingId) {
        await updateKatalogRewardApi(editingId, payload);
        if (showSuccess) showSuccess('Berhasil Diperbarui', 'Reward berhasil diperbarui!');
      } else {
        await createKatalogRewardApi(payload);
        if (showSuccess) showSuccess('Berhasil Ditambahkan', 'Reward baru berhasil ditambahkan!');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      if (showToast) showToast(err.message || 'Gagal menyimpan reward', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (
      await confirm({
        title: 'Hapus reward dari katalog?',
        message:
          'Item hilang dari halaman reward member. Penukaran yang sudah pernah disetujui tetap tercatat di riwayat.',
        confirmText: 'Hapus',
        danger: true,
      })
    ) {
      try {
        await deleteKatalogRewardApi(id);
        if (showSuccess) showSuccess('Berhasil Dihapus', 'Data tertulis kini tidak lagi tersedia di sistem.');
        loadData();
      } catch (err) {
        if (showToast) showToast(err.message || 'Gagal menghapus reward', 'error');
      }
    }
  };

  const columns = [
    {
      key: 'nama_reward',
      label: 'Reward',
      minWidth: '240px',
      render: (item) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Thumbnail reward: pakai gambar upload/URL, fallback ikon generik */}
          {item.gambar ? (
            <img
              src={item.gambar}
              alt={item.nama_reward}
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                objectFit: 'cover',
                flexShrink: 0,
                border: '1px solid #E4EAE3',
              }}
            />
          ) : (
            <span
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                backgroundColor: '#F3F5F2',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#9AAB9D',
                flexShrink: 0,
              }}
            >
              <Gift size={18} />
            </span>
          )}
          <div style={{ minWidth: 0, maxWidth: '320px' }}>
            <div style={{ fontWeight: '700', color: '#17291A' }}>{item.nama_reward}</div>
            {item.deskripsi && (
              <div
                style={{
                  fontSize: '0.78rem',
                  color: '#9AAB9D',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {item.deskripsi}
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'tipe',
      label: 'Tipe',
      width: '130px',
      render: (item) => (
        <Badge variant={TIPE_VARIANT[item.tipe] || 'blue'} size="sm">
          {TIPE_LABEL[item.tipe] || item.tipe}
        </Badge>
      ),
    },
    {
      key: 'koin_dibutuhkan',
      label: 'Harga',
      width: '130px',
      align: 'right',
      numeric: true,
      nowrap: true,
      render: (item) => (
        <span style={{ fontWeight: '700', color: '#B26A00' }}>
          {formatCoins(item.koin_dibutuhkan)} KOIN
        </span>
      ),
    },
    {
      key: 'stok',
      label: 'Stok',
      width: '90px',
      align: 'right',
      numeric: true,
      render: (item) => (
        <span style={{ fontWeight: '700', color: '#17291A' }}>{item.stok}</span>
      ),
    },
    {
      key: 'status_aktif',
      label: 'Status',
      width: '110px',
      render: (item) => (
        <Badge variant={item.status_aktif ? 'green' : 'gray'} size="sm">
          {item.status_aktif ? 'Aktif' : 'Nonaktif'}
        </Badge>
      ),
    },
    {
      key: 'aksi',
      label: 'Aksi',
      width: '150px',
      align: 'right',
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
    <div style={{ backgroundColor: '#F3F5F2', minHeight: '85vh', paddingBottom: '80px' }}>
      <AdminPageHeader
        badges={[{ text: 'Master Data', variant: 'blue' }]}
        title="Katalog Reward"
        subtitle="Item hadiah yang bisa ditukar member dengan koin: barang, voucher, atau saldo digital."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={handleRefresh} leftIcon={<RefreshCw size={14} />}>
              Segarkan
            </Button>
            <Button variant="primary" size="sm" onClick={handleOpenAdd} leftIcon={<Plus size={15} />}>
              Tambah Reward
            </Button>
          </>
        }
      />

      <div className="container" style={{ marginTop: '28px' }}>
        <DataTable
          columns={columns}
          rows={items}
          loading={loading}
          maxHeight="560px"
          emptyIcon={<Gift size={40} />}
          emptyTitle="Katalog reward masih kosong"
          emptyMessage='Klik "Tambah Reward" untuk mengisi hadiah pertama, lalu atur harga koin dan stoknya.'
          onEmptyAction={handleOpenAdd}
          emptyActionLabel="Tambah Reward"
        />
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Reward' : 'Tambah Reward'}
        subtitle="Stok berkurang otomatis saat admin menyetujui penukaran member"
        maxWidth="520px"
      >
        <form onSubmit={handleSave}>
          <Input
            label="Nama Reward"
            value={form.nama_reward}
            onChange={(e) => setForm({ ...form, nama_reward: e.target.value })}
            placeholder="Contoh: Voucher GoPay Rp20.000"
            required
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Input
              label="Tipe"
              type="select"
              value={form.tipe}
              onChange={(e) => setForm({ ...form, tipe: e.target.value })}
              options={[
                { value: 'barang', label: 'Barang' },
                { value: 'voucher', label: 'Voucher' },
              ]}
              required
            />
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
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Input
              label="Koin Dibutuhkan"
              type="number"
              min="0.01"
              step="0.01"
              value={form.koin_dibutuhkan}
              onChange={(e) => setForm({ ...form, koin_dibutuhkan: e.target.value })}
              placeholder="Contoh: 15000"
              required
            />
            <Input
              label="Stok"
              type="number"
              min="0"
              value={form.stok}
              onChange={(e) => setForm({ ...form, stok: e.target.value })}
              placeholder="Contoh: 50"
              required
            />
          </div>
          {form.tipe === 'saldo_digital' && (
            <Input
              label="Nilai Rupiah (untuk struk payout)"
              type="number"
              min="0"
              step="500"
              value={form.nilai_rupiah}
              onChange={(e) => setForm({ ...form, nilai_rupiah: e.target.value })}
              placeholder="Contoh: 20000"
              helperText="Nominal rupiah yang dicairkan, tampil di struk pencairan."
            />
          )}
          <Input
            label="Deskripsi"
            type="textarea"
            rows={3}
            value={form.deskripsi}
            onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
            placeholder="Contoh: Voucher digital dikirim ke nomor terdaftar"
          />
          <ImageField
            key={editingId ? `edit-${editingId}` : 'add'}
            label="Gambar Reward"
            fileValue={gambarFile}
            onFileChange={setGambarFile}
            urlValue={form.gambar}
            onUrlChange={(value) => setForm({ ...form, gambar: value })}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" variant="primary">
              {editingId ? 'Simpan Perubahan' : 'Tambah Reward'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
