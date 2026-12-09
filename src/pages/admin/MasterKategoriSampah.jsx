import { useState, useEffect } from 'react';
import { Plus, Edit3, Trash2, RefreshCw, Tags } from 'lucide-react';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import DataTable from '../../components/admin/DataTable';
import {
  getAdminKategoriApi,
  createKategoriApi,
  updateKategoriApi,
  deleteKategoriApi,
} from '../../api/admin';
import { useConfirm } from '../../hooks/useConfirm';
import AdminPageHeader from './AdminPageHeader';

/**
 * Master Data: Kategori Sampah (CRUD), /admin/master/kategori
 */
export default function MasterKategoriSampah({ showToast, showSuccess }) {
  const confirm = useConfirm();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ nama_kategori: '', deskripsi: '', icon: '' });

  const loadData = () =>
    getAdminKategoriApi()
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
      if (showToast) showToast(`Berhasil memuat ${data.length} kategori.`, 'success');
    });
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setForm({ nama_kategori: '', deskripsi: '', icon: '' });
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingId(item.id);
    setForm({
      nama_kategori: item.nama_kategori,
      deskripsi: item.deskripsi || '',
      icon: item.icon || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateKategoriApi(editingId, form);
        if (showSuccess) showSuccess('Berhasil Diperbarui', 'Kategori berhasil diperbarui!');
      } else {
        await createKategoriApi(form);
        if (showSuccess) showSuccess('Berhasil Ditambahkan', 'Kategori baru berhasil dibuat!');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      if (showToast) showToast(err.message || 'Gagal menyimpan kategori', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (
      await confirm({
        title: 'Hapus kategori sampah?',
        message:
          'Kategori dihapus dari katalog. Jenis sampah di dalamnya tidak ikut terhapus.',
        confirmText: 'Hapus',
        danger: true,
      })
    ) {
      try {
        await deleteKategoriApi(id);
        if (showSuccess) showSuccess('Berhasil Dihapus', 'Data tertulis kini tidak lagi tersedia di sistem.');
        loadData();
      } catch (err) {
        if (showToast) showToast(err.message || 'Gagal menghapus kategori', 'error');
      }
    }
  };

  const columns = [
    {
      key: 'nama_kategori',
      label: 'Kategori',
      minWidth: '180px',
      render: (item) => (
        <span style={{ fontWeight: '700', color: '#17291A' }}>{item.nama_kategori}</span>
      ),
    },
    {
      key: 'deskripsi',
      label: 'Deskripsi',
      minWidth: '220px',
      render: (item) => (
        <div
          style={{
            color: '#76877A',
            maxWidth: '380px',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {item.deskripsi || '-'}
        </div>
      ),
    },
    {
      key: 'jenis_sampah_count',
      label: 'Jumlah Jenis',
      width: '130px',
      align: 'right',
      numeric: true,
      nowrap: true,
      render: (item) => (
        <span style={{ fontWeight: '700', color: '#2E7D32' }}>
          {item.jenis_sampah_count ?? 0} jenis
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
    <div style={{ backgroundColor: '#F7FAF7', minHeight: '85vh', paddingBottom: '80px' }}>
      <AdminPageHeader
        badges={[{ text: 'Master Data', variant: 'blue' }]}
        title="Kategori Sampah"
        subtitle="Kelompok besar jenis sampah (Plastik, Kertas, Logam, ...) yang tampil di katalog /katalog-sampah."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={handleRefresh} leftIcon={<RefreshCw size={14} />}>
              Segarkan
            </Button>
            <Button variant="primary" size="sm" onClick={handleOpenAdd} leftIcon={<Plus size={15} />}>
              Tambah Kategori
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
          emptyIcon={<Tags size={40} />}
          emptyTitle="Belum ada kategori sampah"
          emptyMessage='Klik "Tambah Kategori" untuk membuat kelompok pertama, misalnya Plastik atau Kertas.'
          onEmptyAction={handleOpenAdd}
          emptyActionLabel="Tambah Kategori"
        />
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Kategori Sampah' : 'Tambah Kategori Sampah'}
        subtitle="Kategori mengelompokkan jenis-jenis sampah di katalog"
        maxWidth="480px"
      >
        <form onSubmit={handleSave}>
          <Input
            label="Nama Kategori"
            value={form.nama_kategori}
            onChange={(e) => setForm({ ...form, nama_kategori: e.target.value })}
            placeholder="Contoh: Plastik"
            required
          />
          <Input
            label="Ikon Tampilan"
            value={form.icon}
            onChange={(e) => setForm({ ...form, icon: e.target.value })}
            placeholder="Satu karakter pendek untuk katalog (opsional)"
          />
          <Input
            label="Deskripsi"
            type="textarea"
            rows={3}
            value={form.deskripsi}
            onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
            placeholder="Contoh: Botol, kemasan, dan plastik sekali pakai"
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" variant="primary">
              {editingId ? 'Simpan Perubahan' : 'Buat Kategori'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
