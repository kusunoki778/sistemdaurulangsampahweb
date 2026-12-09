import { useState, useEffect } from 'react';
import { Plus, Edit3, Trash2, RefreshCw, HelpCircle } from 'lucide-react';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import DataTable from '../../components/admin/DataTable';
import { formatCoins } from '../../utils/helpers';
import {
  getAdminKuisApi,
  createKuisApi,
  updateKuisApi,
  deleteKuisApi,
  getKuisDetailApi,
  createSoalApi,
  updateSoalApi,
  deleteSoalApi,
} from '../../api/admin';
import { useConfirm } from '../../hooks/useConfirm';
import AdminPageHeader from './AdminPageHeader';

/**
 * Gamifikasi: Kuis Harian (CRUD), /admin/gamifikasi/kuis
 */
export default function GamifikasiKuis({ showToast, showSuccess }) {
  const confirm = useConfirm();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    judul: '',
    deskripsi: '',
    koin_reward: '',
    status_aktif: '1',
  });

  // Soal kuis: hanya bisa dikelola setelah kuis tersimpan (butuh quiz_id).
  const [soalList, setSoalList] = useState([]);
  const [soalLoading, setSoalLoading] = useState(false);
  const [soalFormOpen, setSoalFormOpen] = useState(false);
  const [editingSoalId, setEditingSoalId] = useState(null);
  const [soalForm, setSoalForm] = useState({
    pertanyaan: '',
    opsi_a: '',
    opsi_b: '',
    opsi_c: '',
    opsi_d: '',
    jawaban_benar: 'a',
  });

  const loadData = () =>
    getAdminKuisApi()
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
      if (showToast) showToast(`Berhasil memuat ${data.length} kuis.`, 'success');
    });
  };


  const SOAL_KOSONG = {
    pertanyaan: '',
    opsi_a: '',
    opsi_b: '',
    opsi_c: '',
    opsi_d: '',
    jawaban_benar: 'a',
  };

  const muatSoal = async (kuisId) => {
    if (!kuisId) {
      setSoalList([]);
      return;
    }
    setSoalLoading(true);
    try {
      const detail = await getKuisDetailApi(kuisId);
      setSoalList(detail?.questions || []);
    } catch (err) {
      console.error(err);
      setSoalList([]);
      if (showToast) showToast(err.message || 'Gagal memuat soal kuis.', 'error');
    } finally {
      setSoalLoading(false);
    }
  };

  const handleBukaTambahSoal = () => {
    setEditingSoalId(null);
    setSoalForm(SOAL_KOSONG);
    setSoalFormOpen(true);
  };

  const handleBukaEditSoal = (soal) => {
    setEditingSoalId(soal.id);
    setSoalForm({
      pertanyaan: soal.pertanyaan || '',
      opsi_a: soal.opsi_a || '',
      opsi_b: soal.opsi_b || '',
      opsi_c: soal.opsi_c || '',
      opsi_d: soal.opsi_d || '',
      jawaban_benar: soal.jawaban_benar || 'a',
    });
    setSoalFormOpen(true);
  };

  const handleSimpanSoal = async (e) => {
    e.preventDefault();
    if (!editingId) {
      if (showToast) showToast('Simpan kuis dulu sebelum menambah soal.', 'error');
      return;
    }

    const payload = {
      pertanyaan: soalForm.pertanyaan.trim(),
      opsi_a: soalForm.opsi_a.trim(),
      opsi_b: soalForm.opsi_b.trim(),
      opsi_c: soalForm.opsi_c.trim(),
      opsi_d: soalForm.opsi_d.trim(),
      jawaban_benar: soalForm.jawaban_benar,
    };

    if (!payload.pertanyaan || !payload.opsi_a || !payload.opsi_b || !payload.opsi_c || !payload.opsi_d) {
      if (showToast) showToast('Pertanyaan dan keempat opsi wajib diisi.', 'error');
      return;
    }

    try {
      if (editingSoalId) {
        await updateSoalApi(editingId, editingSoalId, payload);
        if (showToast) showToast('Soal diperbarui.', 'success');
      } else {
        await createSoalApi(editingId, payload);
        if (showToast) showToast('Soal ditambahkan.', 'success');
      }
      setSoalFormOpen(false);
      setEditingSoalId(null);
      setSoalForm(SOAL_KOSONG);
      await muatSoal(editingId);
      loadData();
    } catch (err) {
      if (showToast) showToast(err.message || 'Gagal menyimpan soal.', 'error');
    }
  };

  const handleHapusSoal = async (soal) => {
    const ok = await confirm({
      title: 'Hapus soal ini?',
      message: 'Soal akan hilang dari kuis. Jawaban member yang sudah tersimpan tidak berubah.',
      confirmText: 'Hapus Soal',
      danger: true,
    });
    if (!ok) return;

    try {
      await deleteSoalApi(editingId, soal.id);
      if (showToast) showToast('Soal dihapus.', 'success');
      await muatSoal(editingId);
      loadData();
    } catch (err) {
      if (showToast) showToast(err.message || 'Gagal menghapus soal.', 'error');
    }
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setForm({ judul: '', deskripsi: '', koin_reward: '', status_aktif: '1' });
    setSoalList([]);
    setSoalFormOpen(false);
    setEditingSoalId(null);
    setSoalForm(SOAL_KOSONG);
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingId(item.id);
    setForm({
      judul: item.judul,
      deskripsi: item.deskripsi || '',
      koin_reward: String(item.koin_reward),
      status_aktif: item.status_aktif ? '1' : '0',
    });
    setSoalFormOpen(false);
    setEditingSoalId(null);
    setSoalForm(SOAL_KOSONG);
    muatSoal(item.id);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      koin_reward: Number(form.koin_reward),
      status_aktif: form.status_aktif === '1',
    };
    try {
      if (editingId) {
        await updateKuisApi(editingId, payload);
        // Aksi mayor: tampilkan pop-up sukses alih-alih toast
        if (showSuccess) showSuccess('Berhasil Diperbarui', 'Kuis berhasil diperbarui!');
      } else {
        await createKuisApi(payload);
        if (showSuccess) showSuccess('Berhasil Ditambahkan', 'Kuis baru berhasil dibuat!');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      if (showToast) showToast(err.message || 'Gagal menyimpan kuis', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (
      await confirm({
        title: 'Hapus kuis harian?',
        message: 'Riwayat pengerjaan member tidak ikut terhapus.',
        confirmText: 'Hapus',
        danger: true,
      })
    ) {
      try {
        await deleteKuisApi(id);
        if (showSuccess)
          showSuccess('Berhasil Dihapus', 'Data tertulis kini tidak lagi tersedia di sistem.');
        loadData();
      } catch (err) {
        if (showToast) showToast(err.message || 'Gagal menghapus kuis', 'error');
      }
    }
  };

  // Kolom tabel baku: kuis, soal, reward, status, dan aksi baris.
  const columns = [
    {
      key: 'judul',
      label: 'Kuis',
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
                maxWidth: '380px',
              }}
            >
              {item.deskripsi}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'questions_count',
      label: 'Jumlah Soal',
      numeric: true,
      nowrap: true,
      render: (item) => (
        <span style={{ fontWeight: '700', color: '#0369A1' }}>
          {item.questions_count ?? item.questions?.length ?? 0} soal
        </span>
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
        title="Kuis Harian"
        subtitle="Kelola kuis edukasi harian yang member kerjakan untuk mendapat koin tambahan."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={handleRefresh} leftIcon={<RefreshCw size={14} />}>
              Segarkan
            </Button>
            <Button variant="primary" size="sm" onClick={handleOpenAdd} leftIcon={<Plus size={15} />}>
              Tambah Kuis
            </Button>
          </>
        }
      />

      <div className="container" style={{ marginTop: '28px' }}>
        <DataTable
          columns={columns}
          rows={items}
          loading={loading}
          emptyIcon={<HelpCircle size={40} />}
          emptyTitle="Belum ada kuis harian"
          emptyMessage={'Klik "Tambah Kuis" untuk membuat kuis edukasi pertama.'}
          onEmptyAction={handleOpenAdd}
          emptyActionLabel="Tambah Kuis"
        />
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Kuis' : 'Tambah Kuis Harian'}
        subtitle="Kuis memberi koin tambahan setelah member menjawab benar"
        maxWidth="640px"
      >
        <form onSubmit={handleSave}>
          <Input
            label="Judul Kuis"
            value={form.judul}
            onChange={(e) => setForm({ ...form, judul: e.target.value })}
            placeholder="Contoh: Kuis Pemilahan Sampah #12"
            required
          />
          <Input
            label="Deskripsi"
            type="textarea"
            rows={3}
            value={form.deskripsi}
            onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
            placeholder="Contoh: Uji pengetahuanmu soal jenis sampah anorganik"
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Input
              label="Koin Reward"
              type="number"
              min="0"
              step="0.01"
              value={form.koin_reward}
              onChange={(e) => setForm({ ...form, koin_reward: e.target.value })}
              placeholder="Contoh: 50"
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
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" variant="primary">
              {editingId ? 'Simpan Perubahan' : 'Buat Kuis'}
            </Button>
          </div>
        </form>

        {/* Daftar soal hanya muncul saat mengedit kuis yang sudah tersimpan. */}
        {editingId && (
          <div
            style={{
              marginTop: '24px',
              paddingTop: '20px',
              borderTop: '1px solid #E4EAE3',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                marginBottom: '12px',
              }}
            >
              <div>
                <div style={{ fontWeight: '800', color: '#17291A', fontSize: '0.95rem' }}>
                  Soal Kuis
                </div>
                <div style={{ fontSize: '0.8rem', color: '#76877A', marginTop: '2px' }}>
                  {soalList.length > 0
                    ? `${soalList.length} soal. Member hanya bisa mengerjakan kuis yang punya soal.`
                    : 'Belum ada soal. Kuis tanpa soal tidak bisa dikerjakan member.'}
                </div>
              </div>
              {!soalFormOpen && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleBukaTambahSoal}
                  leftIcon={<Plus size={14} />}
                >
                  Tambah Soal
                </Button>
              )}
            </div>

            {soalLoading ? (
              <div style={{ padding: '16px 0', color: '#76877A', fontSize: '0.85rem' }}>
                Memuat soal...
              </div>
            ) : soalList.length === 0 ? (
              <div
                style={{
                  padding: '16px',
                  borderRadius: '10px',
                  backgroundColor: '#FFF2D2',
                  border: '1px solid #F3DEA9',
                  color: '#8A5B00',
                  fontSize: '0.82rem',
                  fontWeight: '600',
                }}
              >
                Belum ada soal pada kuis ini. Klik Tambah Soal untuk membuat soal pertama.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {soalList.map((soal, indeks) => (
                  <div
                    key={soal.id}
                    style={{
                      padding: '12px 14px',
                      borderRadius: '10px',
                      border: '1px solid #E4EAE3',
                      backgroundColor: '#FAFBFA',
                    }}
                  >
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                      <span
                        style={{
                          fontWeight: '800',
                          color: '#0369A1',
                          fontSize: '0.8rem',
                          lineHeight: '1.6',
                        }}
                      >
                        {indeks + 1}.
                      </span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: '700', color: '#17291A', fontSize: '0.87rem' }}>
                          {soal.pertanyaan}
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '6px',
                            marginTop: '8px',
                          }}
                        >
                          {['a', 'b', 'c', 'd'].map((huruf) => {
                            const teks = soal[`opsi_${huruf}`];
                            const benar = soal.jawaban_benar === huruf;

                            return (
                              <span
                                key={huruf}
                                style={{
                                  fontSize: '0.76rem',
                                  padding: '3px 8px',
                                  borderRadius: '6px',
                                  backgroundColor: benar ? '#E6F4EA' : '#F3F5F2',
                                  border: `1px solid ${benar ? '#B7DFC3' : '#E4EAE3'}`,
                                  color: benar ? '#1B5E20' : '#4A5D4E',
                                  fontWeight: benar ? '700' : '500',
                                }}
                              >
                                {huruf.toUpperCase()}. {teks}
                                {benar ? ' (benar)' : ''}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                        <button
                          type="button"
                          onClick={() => handleBukaEditSoal(soal)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            border: '1px solid #CFE0F5',
                            background: '#F2F8FF',
                            cursor: 'pointer',
                            color: '#0369A1',
                            fontSize: '0.76rem',
                            fontWeight: '700',
                            padding: '5px 9px',
                            borderRadius: '7px',
                          }}
                        >
                          <Edit3 size={13} />
                          Ubah
                        </button>
                        <button
                          type="button"
                          onClick={() => handleHapusSoal(soal)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            border: '1px solid #F3C7C7',
                            background: '#FDF2F2',
                            cursor: 'pointer',
                            color: '#C62828',
                            fontSize: '0.76rem',
                            fontWeight: '700',
                            padding: '5px 9px',
                            borderRadius: '7px',
                          }}
                        >
                          <Trash2 size={13} />
                          Hapus
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {soalFormOpen && (
              <form
                onSubmit={handleSimpanSoal}
                style={{
                  marginTop: '14px',
                  padding: '16px',
                  borderRadius: '10px',
                  border: '1px solid #D7E4F5',
                  backgroundColor: '#F7FAFE',
                }}
              >
                <div style={{ fontWeight: '800', color: '#17291A', marginBottom: '10px' }}>
                  {editingSoalId ? 'Ubah Soal' : 'Soal Baru'}
                </div>
                <Input
                  label="Pertanyaan"
                  type="textarea"
                  rows={2}
                  value={soalForm.pertanyaan}
                  onChange={(e) => setSoalForm({ ...soalForm, pertanyaan: e.target.value })}
                  placeholder="Contoh: Sampah plastik PET biasanya berbentuk apa?"
                  required
                />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  {['a', 'b', 'c', 'd'].map((huruf) => (
                    <Input
                      key={huruf}
                      label={`Opsi ${huruf.toUpperCase()}`}
                      value={soalForm[`opsi_${huruf}`]}
                      onChange={(e) => setSoalForm({ ...soalForm, [`opsi_${huruf}`]: e.target.value })}
                      placeholder={`Jawaban pilihan ${huruf.toUpperCase()}`}
                      required
                    />
                  ))}
                </div>
                <Input
                  label="Jawaban Benar"
                  type="select"
                  value={soalForm.jawaban_benar}
                  onChange={(e) => setSoalForm({ ...soalForm, jawaban_benar: e.target.value })}
                  options={[
                    { value: 'a', label: 'A' },
                    { value: 'b', label: 'B' },
                    { value: 'c', label: 'C' },
                    { value: 'd', label: 'D' },
                  ]}
                  required
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setSoalFormOpen(false);
                      setEditingSoalId(null);
                      setSoalForm(SOAL_KOSONG);
                    }}
                  >
                    Batal
                  </Button>
                  <Button type="submit" variant="primary">
                    {editingSoalId ? 'Simpan Soal' : 'Tambah Soal'}
                  </Button>
                </div>
              </form>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
