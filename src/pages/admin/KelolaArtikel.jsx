import { useState, useEffect } from 'react';
import { Plus, Edit3, Trash2, RefreshCw, Newspaper } from 'lucide-react';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import DataTable from '../../components/admin/DataTable';
import ImageField from '../../components/common/ImageField';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import { formatDate } from '../../utils/helpers';
import {
  getAdminArticlesApi,
  createArticleApi,
  updateArticleApi,
  deleteArticleApi,
} from '../../api/article';
import { useConfirm } from '../../hooks/useConfirm';
import AdminPageHeader from './AdminPageHeader';

/**
 * Kelola Artikel Edukasi (CMS konten /artikel), /admin/artikel
 */
export default function KelolaArtikel({ showToast, showSuccess }) {
  const confirm = useConfirm();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal Add / Edit
  const [articleModalOpen, setArticleModalOpen] = useState(false);
  const [editingArticleId, setEditingArticleId] = useState(null);
  const [articleForm, setArticleForm] = useState({
    judul: '',
    kategori: 'Pemilahan Sampah',
    deskripsi_singkat: '',
    konten_lengkap: '',
    gambar: '',
  });
  const [gambarFile, setGambarFile] = useState(null);

  const loadArticlesData = () =>
    getAdminArticlesApi()
      .then((data) => {
        setArticles(data);
        setLoading(false);
        return data;
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
        return [];
      });

  useEffect(() => {
    loadArticlesData();
  }, []);

  const handleRefresh = () => {
    setLoading(true);
    loadArticlesData().then((data) => {
      if (showToast) showToast(`Berhasil memuat ${data.length} artikel.`, 'success');
    });
  };

  const handleOpenAddArticle = () => {
    setEditingArticleId(null);
    setArticleForm({
      judul: '',
      kategori: 'Pemilahan Sampah',
      deskripsi_singkat: '',
      konten_lengkap: '',
      gambar: '',
    });
    setGambarFile(null);
    setArticleModalOpen(true);
  };

  const handleOpenEditArticle = (art) => {
    setEditingArticleId(art.id);
    setArticleForm({
      judul: art.judul,
      kategori: art.kategori,
      deskripsi_singkat: art.deskripsi_singkat,
      konten_lengkap: art.konten_lengkap,
      gambar: art.gambar || '',
    });
    setGambarFile(null);
    setArticleModalOpen(true);
  };

  const handleSaveArticle = async (e) => {
    e.preventDefault();
    const payload = { ...articleForm };
    if (gambarFile) payload.gambar_file = gambarFile;
    try {
      if (editingArticleId) {
        await updateArticleApi(editingArticleId, payload);
        // Aksi mayor: tampilkan pop-up sukses alih-alih toast
        if (showSuccess) showSuccess('Berhasil Diperbarui', 'Artikel berhasil diperbarui!');
      } else {
        await createArticleApi(payload);
        if (showSuccess) showSuccess('Artikel Diterbitkan', 'Kini tayang di aplikasi member dan website.');
      }
      setArticleModalOpen(false);
      loadArticlesData();
    } catch (err) {
      if (showToast) showToast(err.message || 'Gagal menyimpan artikel', 'error');
    }
  };

  const handleDeleteArticle = async (id) => {
    if (
      await confirm({
        title: 'Hapus artikel edukasi?',
        message: 'Artikel dihapus permanen dari halaman /artikel.',
        confirmText: 'Hapus Artikel',
        danger: true,
      })
    ) {
      try {
        await deleteArticleApi(id);
        if (showSuccess) showSuccess('Berhasil Dihapus', 'Artikel kini tidak lagi tayang.');
        loadArticlesData();
      } catch (err) {
        if (showToast) showToast(err.message || 'Gagal menghapus artikel', 'error');
      }
    }
  };

  // Kolom tabel baku: judul, kategori, penulis, tanggal, dan aksi baris.
  const columns = [
    {
      key: 'judul',
      label: 'Judul Artikel',
      minWidth: '280px',
      render: (art) => (
        <div
          style={{
            fontWeight: '700',
            color: '#17291A',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            maxWidth: '340px',
          }}
        >
          {art.judul}
        </div>
      ),
    },
    {
      key: 'kategori',
      label: 'Kategori',
      nowrap: true,
      render: (art) => (
        <Badge variant="green" size="sm">
          {art.kategori}
        </Badge>
      ),
    },
    {
      key: 'penulis',
      label: 'Penulis',
      nowrap: true,
      render: (art) => (
        <span style={{ color: '#76877A' }}>{art.author?.name?.split(' ')[0] || 'Admin'}</span>
      ),
    },
    {
      key: 'tanggal_publikasi',
      label: 'Tanggal Publikasi',
      nowrap: true,
      render: (art) => (
        <span style={{ color: '#76877A' }}>{formatDate(art.tanggal_publikasi)}</span>
      ),
    },
    {
      key: 'aksi',
      label: 'Aksi',
      align: 'right',
      nowrap: true,
      render: (art) => (
        <div style={{ display: 'inline-flex', gap: '8px' }}>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => handleOpenEditArticle(art)}
            leftIcon={<Edit3 size={14} />}
          >
            Edit
          </Button>
          <Button size="sm" variant="danger" onClick={() => handleDeleteArticle(art.id)}>
            <Trash2 size={14} />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div style={{ backgroundColor: '#F3F5F2', minHeight: '85vh', paddingBottom: '80px' }}>
      <AdminPageHeader
        badges={[{ text: 'Konten & Edukasi', variant: 'blue' }]}
        title="Kelola Artikel Edukasi"
        subtitle="Kelola konten edukasi pemilahan sampah dan artikel panduan lingkungan yang tampil di halaman /artikel."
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
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '20px',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#17291A' }}>
              Daftar Artikel Edukasi
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#76877A' }}>
              {articles.length} artikel terdaftar di CMS Livora
            </p>
          </div>

          <Button variant="primary" onClick={handleOpenAddArticle} leftIcon={<Plus size={18} />}>
            Tambah Artikel Baru
          </Button>
        </div>

        <DataTable
          columns={columns}
          rows={articles}
          loading={loading}
          emptyIcon={<Newspaper size={40} />}
          emptyTitle="Belum ada artikel edukasi"
          emptyMessage={'Klik "Tambah Artikel Baru" untuk menerbitkan konten pertama.'}
          onEmptyAction={handleOpenAddArticle}
          emptyActionLabel="Tambah Artikel"
        />
      </div>

      {/* Modal Add / Edit Artikel */}
      <Modal
        isOpen={articleModalOpen}
        onClose={() => setArticleModalOpen(false)}
        title={editingArticleId ? 'Edit Artikel Edukasi' : 'Tulis Artikel Edukasi Baru'}
        subtitle="Publikasikan wawasan baru mengenai pemilahan dan daur ulang sampah"
        maxWidth="640px"
      >
        <form onSubmit={handleSaveArticle}>
          <Input
            label="Judul Artikel"
            value={articleForm.judul}
            onChange={(e) => setArticleForm({ ...articleForm, judul: e.target.value })}
            placeholder="Contoh: 5 Cara Memanfaatkan Kardus Bekas di Rumah"
            required
          />

          <Input
            label="Kategori"
            type="select"
            value={articleForm.kategori}
            onChange={(e) => setArticleForm({ ...articleForm, kategori: e.target.value })}
            options={[
              { value: 'Pemilahan Sampah', label: 'Pemilahan Sampah' },
              { value: 'Daur Ulang', label: 'Daur Ulang' },
              { value: 'Gaya Hidup', label: 'Gaya Hidup' },
              { value: 'Ekonomi Hijau', label: 'Ekonomi Hijau' },
              { value: 'Isu Lingkungan', label: 'Isu Lingkungan' },
            ]}
          />

          <Input
            label="Deskripsi Singkat (Ringkasan)"
            type="textarea"
            rows={2}
            value={articleForm.deskripsi_singkat}
            onChange={(e) =>
              setArticleForm({ ...articleForm, deskripsi_singkat: e.target.value })
            }
            placeholder="Ringkasan 1-2 kalimat untuk kartu artikel..."
            required
          />

          <Input
            label="Konten Lengkap"
            type="textarea"
            rows={6}
            value={articleForm.konten_lengkap}
            onChange={(e) =>
              setArticleForm({ ...articleForm, konten_lengkap: e.target.value })
            }
            placeholder="Tuliskan isi artikel edukasi secara lengkap di sini..."
            required
          />

          <ImageField
            key={editingArticleId ? `edit-${editingArticleId}` : 'add'}
            label="Gambar Artikel"
            fileValue={gambarFile}
            onFileChange={setGambarFile}
            urlValue={articleForm.gambar}
            onUrlChange={(value) => setArticleForm({ ...articleForm, gambar: value })}
          />

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '10px',
              marginTop: '20px',
            }}
          >
            <Button variant="ghost" onClick={() => setArticleModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" variant="primary">
              {editingArticleId ? 'Simpan Perubahan' : 'Terbitkan Artikel'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
