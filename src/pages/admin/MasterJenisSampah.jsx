import { useState, useEffect } from 'react';
import { Plus, Edit3, Trash2, RefreshCw, Package } from 'lucide-react';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import ImageField from '../../components/common/ImageField';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import DataTable from '../../components/admin/DataTable';
import { formatCoins } from '../../utils/helpers';
import {
  getAdminJenisApi,
  getAdminKategoriApi,
  createJenisApi,
  updateJenisApi,
  deleteJenisApi,
} from '../../api/admin';
import { useConfirm } from '../../hooks/useConfirm';
import AdminPageHeader from './AdminPageHeader';

/**
 * Master Data: Jenis Sampah (CRUD), /admin/master/jenis
 * Menentukan satuan (kg/liter/pcs) dan koin per satuan untuk kalkulasi setoran.
 */
export default function MasterJenisSampah({ showToast, showSuccess }) {
  const confirm = useConfirm();
  const [items, setItems] = useState([]);
  const [kategoriList, setKategoriList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    kategori_id: '',
    nama_jenis: '',
    satuan: 'kg',
    poin_per_satuan: '',
    deskripsi: '',
    gambar: '',
  });
  const [gambarFile, setGambarFile] = useState(null);

  const loadData = () =>
    Promise.all([getAdminJenisApi(), getAdminKategoriApi()])
      .then(([jenis, kategori]) => {
        setItems(jenis);
        setKategoriList(kategori);
        setLoading(false);
        return jenis;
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
      if (showToast) showToast(`Berhasil memuat ${data.length} jenis sampah.`, 'success');
    });
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setForm({
      kategori_id: kategoriList[0]?.id || '',
      nama_jenis: '',
      satuan: 'kg',
      poin_per_satuan: '',
      deskripsi: '',
      gambar: '',
    });
    setGambarFile(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingId(item.id);
    setForm({
      kategori_id: String(item.kategori_id),
      nama_jenis: item.nama_jenis,
      satuan: item.satuan,
      poin_per_satuan: String(item.poin_per_satuan),
      deskripsi: item.deskripsi || '',
      gambar: item.gambar || '',
    });
    setGambarFile(null);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      kategori_id: Number(form.kategori_id),
      poin_per_satuan: Number(form.poin_per_satuan),
    };
    if (gambarFile) payload.gambar_file = gambarFile;
    try {
      if (editingId) {
        await updateJenisApi(editingId, payload);
        if (showSuccess) showSuccess('Berhasil Diperbarui', 'Jenis sampah berhasil diperbarui!');
      } else {
        await createJenisApi(payload);
        if (showSuccess) showSuccess('Berhasil Ditambahkan', 'Jenis sampah baru berhasil dibuat!');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      if (showToast) showToast(err.message || 'Gagal menyimpan jenis sampah', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (
      await confirm({
        title: 'Hapus jenis sampah?',
        message:
          'Item tidak lagi bisa disetor member. Riwayat setor yang sudah tercatat tidak berubah.',
        confirmText: 'Hapus',
        danger: true,
      })
    ) {
      try {
        await deleteJenisApi(id);
        if (showSuccess) showSuccess('Berhasil Dihapus', 'Data tertulis kini tidak lagi tersedia di sistem.');
        loadData();
      } catch (err) {
        if (showToast) showToast(err.message || 'Gagal menghapus jenis sampah', 'error');
      }
    }
  };

  const kategoriName = (id) => kategoriList.find((k) => k.id === id)?.nama_kategori || '-';

  const columns = [
    {
      key: 'nama_jenis',
      label: 'Jenis Sampah',
      minWidth: '200px',
      render: (item) => (
        <div>
          <div style={{ fontWeight: '700', color: '#17291A' }}>{item.nama_jenis}</div>
          {item.deskripsi && (
            <div style={{ fontSize: '0.78rem', color: '#9AAB9D' }}>{item.deskripsi}</div>
          )}
        </div>
      ),
    },
    {
      key: 'kategori',
      label: 'Kategori',
      minWidth: '150px',
      render: (item) => (
        <Badge variant="green" size="sm">
          {item.kategori?.nama_kategori || kategoriName(item.kategori_id)}
        </Badge>
      ),
    },
    {
      key: 'satuan',
      label: 'Satuan',
      width: '110px',
      render: (item) => (
        <span style={{ color: '#76877A', fontWeight: '600' }}>{item.satuan}</span>
      ),
    },
    {
      key: 'poin_per_satuan',
      label: 'Koin per Satuan',
      width: '150px',
      align: 'right',
      numeric: true,
      nowrap: true,
      render: (item) => (
        <span style={{ fontWeight: '700', color: '#B26A00' }}>
          {formatCoins(item.poin_per_satuan)} koin
        </span>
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
        title="Jenis Sampah"
        subtitle="Daftar item yang bisa disetor member beserta satuan dan koin per satuan (dasar perhitungan setoran)."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={handleRefresh} leftIcon={<RefreshCw size={14} />}>
              Segarkan
            </Button>
            <Button variant="primary" size="sm" onClick={handleOpenAdd} leftIcon={<Plus size={15} />}>
              Tambah Jenis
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
          emptyIcon={<Package size={40} />}
          emptyTitle="Belum ada jenis sampah"
          emptyMessage='Buat kategori dulu, lalu klik "Tambah Jenis" untuk menambahkan item yang bisa disetor member.'
          onEmptyAction={handleOpenAdd}
          emptyActionLabel="Tambah Jenis"
        />
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Jenis Sampah' : 'Tambah Jenis Sampah'}
        subtitle="Satuan dan koin dipakai sistem saat admin menyetujui setoran"
        maxWidth="520px"
      >
        <form onSubmit={handleSave}>
          <Input
            label="Kategori"
            type="select"
            value={form.kategori_id}
            onChange={(e) => setForm({ ...form, kategori_id: e.target.value })}
            options={kategoriList.map((k) => ({ value: String(k.id), label: k.nama_kategori }))}
            required
          />
          <Input
            label="Nama Jenis"
            value={form.nama_jenis}
            onChange={(e) => setForm({ ...form, nama_jenis: e.target.value })}
            placeholder="Contoh: Botol PET Bening"
            required
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Input
              label="Satuan"
              type="select"
              value={form.satuan}
              onChange={(e) => setForm({ ...form, satuan: e.target.value })}
              options={[
                { value: 'kg', label: 'kg' },
                { value: 'liter', label: 'liter' },
                { value: 'pcs', label: 'pcs' },
              ]}
              required
            />
            <Input
              label="Koin per Satuan"
              type="number"
              min="0.01"
              step="0.01"
              value={form.poin_per_satuan}
              onChange={(e) => setForm({ ...form, poin_per_satuan: e.target.value })}
              placeholder="Contoh: 150"
              required
            />
          </div>
          <Input
            label="Deskripsi"
            type="textarea"
            rows={3}
            value={form.deskripsi}
            onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
            placeholder="Contoh: Botol minuman bekas, dicuci dan tanpa tutup"
          />
          <ImageField
            key={editingId ? `edit-${editingId}` : 'add'}
            label="Gambar Jenis Sampah"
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
              {editingId ? 'Simpan Perubahan' : 'Tambah Jenis'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
